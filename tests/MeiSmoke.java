import dev.omalauncher.widgets.lang.*;
import dev.omalauncher.widgets.lang.Compiler;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;

/**
 * Drive the actual OWL program in a simulated home-screen host.
 * Run with Java 17 and owl.jar. One JSON object in and one JSON object out per line.
 * Only the single-canvas widget layout is modeled. No Android action is dispatched.
 */
public class MeiSmoke implements Host {
    static final Json JSON = Json.INSTANCE;
    static final Value NONE = Null.INSTANCE;
    static final Value YES = JSON.parse("true"), NO = JSON.parse("false");
    static final int MAX_LINE = 4 * 1024 * 1024;
    static Value num(double v) { return JSON.parse(Double.toString(v)); }
    static Value str(String s) {
        return JSON.parse("\"" + s.replace("\\", "\\\\").replace("\"", "\\\"")
            .replace("\n", "\\n").replace("\r", "\\r").replace("\t", "\\t") + "\"");
    }
    static double readNum(Map<String,Value> row, String key, double fallback) {
        Double n = ValueKt.num(row.getOrDefault(key, NONE));
        return n == null ? fallback : n;
    }
    static boolean flag(Map<String,Value> row, String key, boolean fallback) {
        return row.getOrDefault(key, fallback ? YES : NO).getTruthy();
    }

    final Program program;
    final Env root = Env.Companion.root(this);
    final Budget budget = new Budget();
    final Map<String,Integer> slots = new LinkedHashMap<>();
    final Map<Integer,Value> cells = new HashMap<>();
    final Map<Trigger,Value> seen = new IdentityHashMap<>();
    final Map<Trigger,Double> scheduled = new IdentityHashMap<>();
    final List<Value> calls = new ArrayList<>();
    final List<Hit> targets = new ArrayList<>();
    final Map<Integer,Value> colors = new HashMap<>();
    final Set<Integer> derived = new HashSet<>();
    record Hit(double x, double y, double w, double h, Map<String,Action> actions, Env env) {
        boolean contains(double px, double py) {
            return px >= x && py >= y && px < x+w && py < y+h;
        }
    }
    Hit captured;
    double now = 1_797_098_400, seconds = 0, width = 320, height = 240;
    boolean started;

    MeiSmoke(Program p) {
        program = p;
        for (int i=0; i<p.getGlobals().size(); i++) {
            Global g = p.getGlobals().get(i);
            slots.put(g.getName(), i);
            if (g instanceof Global.Let) derived.add(i);
            if (g instanceof Global.Asset) cells.put(i, str("asset:" + g.getName()));
        }
    }
    void reset(boolean keep) {
        captured = null;
        seen.clear();
        scheduled.clear();
        invalidate();
        for (int i=0; i<program.getGlobals().size(); i++) {
            if (program.getGlobals().get(i) instanceof Global.State state &&
                (!keep || !state.getPersist() || !cells.containsKey(i))) {
                write(i, budget.eval(state.getInit(), root));
            }
        }
        started = true;
    }
    void invalidate() { cells.keySet().removeIf(derived::contains); }
    public Value read(int index) {
        Value v = cells.get(index);
        if (v != null) return v;
        if (!(program.getGlobals().get(index) instanceof Global.Let d)) return NONE;
        Value result = d.getValue().invoke(root);
        cells.put(index, result);
        return result;
    }
    public void write(int index, Value value) {
        if (!Objects.equals(cells.put(index,value), value)) invalidate();
    }
    public Integer theme(String name) {
        return switch (name) {
            case "background" -> 0xff1a1b26;
            case "foreground" -> 0xffc0caf5;
            case "surface" -> 0xff24283b;
            case "white" -> 0xffffffff;
            case "black" -> 0xff000000;
            default -> 0xff7aa2f7;
        };
    }
    public double time() { return seconds; }
    public Value tile(String name) {
        return switch (name) {
            case "tileWidth" -> num(width);
            case "tileHeight" -> num(height);
            case "cols" -> num(4);
            case "rows" -> num(3);
            default -> NONE;
        };
    }
    public Budget getBudget() { return budget; }
    public void report(String error) { throw new AssertionError(error); }
    public void act(String method, List<? extends Value> args) {
        calls.add(new Obj(Map.of("op",str(method), "args",new Lst(args))));
    }

    Value printable(Value v) {
        if (v instanceof Col c) {
            int argb = Builtins.INSTANCE.argb(c,this);
            return colors.computeIfAbsent(argb, n -> str(String.format("#%08x", Integer.rotateLeft(n,8))));
        }
        if (v instanceof Gradient g) {
            return new Obj(Map.of("type",str(g.getRadial() ? "radial" : "linear"),
                "coords",new Lst(g.getCoords().stream().map(f -> num(f)).toList()),
                "colors",new Lst(g.getColors().stream().map(this::printable).toList())));
        }
        if (v instanceof Lst list) return new Lst(list.getItems().stream().map(this::printable).toList());
        if (v instanceof Obj obj) {
            Map<String,Value> out = new LinkedHashMap<>();
            obj.getFields().forEach((key,value) -> out.put(key,printable(value)));
            return new Obj(out);
        }
        return v;
    }

    void visit(List<WNode> nodes, Env env, Hit parent, List<Value> out) {
        if (nodes == null) return;
        for (WNode node : nodes) {
            if (node instanceof WNode.If branch) {
                visit(branch.getCond().invoke(env).getTruthy() ? branch.getThen() : branch.getOrElse(), env,parent,out);
            } else if (node instanceof WNode.Lets lets) {
                visit(lets.getChildren(),env.lets(lets.getValues()),parent,out);
            } else if (node instanceof WNode.For loop) {
                int i = 0;
                for (Value item : Builtins.INSTANCE.iterable(loop.getList().invoke(env)))
                    visit(loop.getBody(),env.child(item,num(i++)),parent,out);
            } else if (node instanceof WNode.Element element) {
                Map<String,Value> fields = new LinkedHashMap<>();
                fields.put("op",str(element.getKind()));
                element.getProps().forEach((k,v) -> fields.put(k,v.invoke(env)));
                if (!flag(fields,"visible",true)) continue;
                double x=parent.x, y=parent.y;
                if (fields.get("offset") instanceof Lst offset) {
                    x += ValueKt.num(offset.getItems().get(0));
                    y += ValueKt.num(offset.getItems().get(1));
                }
                double w = readNum(fields,"width",readNum(fields,"size",parent.w));
                double h = readNum(fields,"height",readNum(fields,"size",parent.h));
                Hit hit = new Hit(x,y,w,h,element.getHandlers(),env);
                if (!hit.actions.isEmpty()) targets.add(hit);
                List<Value> children = new ArrayList<>();
                Env sub = element.getKind().equals("Canvas") ? env.child(num(w),num(h)) : env;
                visit(element.getChildren(),sub,hit,children);
                if (!children.isEmpty()) fields.put("children",new Lst(children));
                out.add(new Obj(fields));
            } else if (node instanceof WNode.Draw draw) {
                Map<String,Value> fields = new LinkedHashMap<>();
                fields.put("op",str(draw.getOp()));
                fields.put("args",new Lst(draw.getArgs().stream().map(v->v.invoke(env)).toList()));
                draw.getNamed().forEach((k,v)->fields.put(k,v.invoke(env)));
                if (draw.getChildren()!=null) {
                    List<Value> children = new ArrayList<>();
                    visit(draw.getChildren(),env,parent,children);
                    fields.put("children",new Lst(children));
                }
                out.add(new Obj(fields));
            } else throw new AssertionError("Unknown node " + node);
        }
    }
    Lst render() {
        targets.clear();
        Hit tile = new Hit(0,0,width,height,Map.of(),root);
        if (program.getOnTap()!=null)
            targets.add(new Hit(0,0,width,height,Map.of("onTap",program.getOnTap()),root));
        List<Value> ops = new ArrayList<>();
        invalidate();
        budget.run(()->{
            visit(program.getRoot(),root,tile,ops);
            return null;
        });
        return new Lst(ops);
    }

    void run(Action a, Env env, Map<String,Value> arguments) {
        List<Value> args = a.getParams().stream().map(key -> arguments.getOrDefault(key,num(0))).toList();
        budget.run(()->a.getRun().invoke(env,args));
    }
    void settle() {
        for (int pass=0; pass<16; pass++) {
            boolean changed = false;
            for (Trigger t : program.getTriggers()) {
                if (t.getKind()==TriggerKind.FRAME) continue;
                Value v = budget.eval(t.getExpr(),root);
                Value previous = seen.get(t);
                boolean fire = false;
                switch (t.getKind()) {
                    case WHEN -> {
                        seen.put(t,v);
                        fire = v.getTruthy() && (previous==null || !previous.getTruthy());
                    }
                    case ON -> {
                        if (v==NONE) continue;
                        seen.put(t,v);
                        fire = previous==null ? t.getFirst() : !Objects.equals(previous,v);
                    }
                    case AT -> {
                        Double at = ValueKt.num(v);
                        if (at!=null && at>0 && at<=now && !Objects.equals(previous,v)) {
                            seen.put(t,v);
                            fire = true;
                        }
                    }
                    case EVERY -> {
                        double delay = Math.max(1,ValueKt.num(v));
                        double target = scheduled.computeIfAbsent(t,k -> now+delay);
                        if (now>=target) {
                            scheduled.put(t,now+delay);
                            fire = true;
                        }
                    }
                    default -> throw new AssertionError(t.getKind());
                }
                if (fire) {
                    run(t.getAction(),root,Map.of("old",previous==null ? NONE : previous,"value",v));
                    changed = true;
                }
            }
            if (!changed) return;
        }
        throw new AssertionError("Triggers failed to settle");
    }

    void gesture(String event, Map<String,Value> input) {
        String key = switch(event) {
            case "tap" -> "onTap";
            case "drag" -> "onDrag";
            case "end" -> "onDragEnd";
            case "press" -> "onPress";
            case "release" -> "onRelease";
            default -> throw new IllegalArgumentException("Unsupported event " + event);
        };
        double x=readNum(input,"x",0), y=readNum(input,"y",0);
        render();
        Hit hit = (event.equals("drag") || event.equals("end")) ? captured : null;
        if (hit==null) {
            for (Hit candidate : targets) {
                if (candidate.actions.containsKey(key) && candidate.contains(x,y)) hit = candidate;
            }
        }
        if (event.equals("drag")) captured = hit;
        else captured = null;
        if (hit==null || !hit.actions.containsKey(key)) throw new AssertionError("Missing target "+key+" at "+x+","+y);
        Map<String,Value> args = new HashMap<>(input);
        args.put("width",num(hit.w));
        args.put("height",num(hit.h));
        args.put("x",num(x-hit.x));
        args.put("y",num(y-hit.y));
        run(hit.actions.get(key),hit.env,args);
    }
    void source(String key, Value value) {
        if (slots.containsKey(key)) write(slots.get(key),value);
    }
    void objectSource(String key, Map<String,Value> input, Map<String,String> names, String defaults) {
        if (!slots.containsKey(key)) return;
        Value old = cells.getOrDefault(slots.get(key), JSON.parse(defaults));
        Map<String,Value> fields = new LinkedHashMap<>(((Obj)old).getFields());
        names.forEach((from,to)->{if (input.containsKey(from)) fields.put(to,input.get(from));});
        source(key,new Obj(fields));
    }
    Obj step(Map<String,Value> input) {
        calls.clear();
        double last = seconds;
        seconds=readNum(input,"time",seconds+readNum(input,"dt",0));
        double dt=Math.max(0,Math.min(.1,readNum(input,"dt",seconds-last)));
        now=readNum(input,"now",now+Math.max(0,seconds-last));
        width=readNum(input,"width",width);
        height=readNum(input,"height",height);
        invalidate();
        source("now",num(now));
        objectSource("m",input,Map.of("music","playing"),"{\"playing\":false,\"available\":true}");
        objectSource("modes",input,Map.of("saver","saver"),"{\"saver\":false}");
        objectSource("bat",input,Map.of("battery","level","charging","charging"),"{\"level\":95,\"charging\":false}");
        if (!started || flag(input,"reset",false) || flag(input,"fresh",false)) reset(!flag(input,"fresh",false));
        if (input.get("states") instanceof Obj overrides) {
            overrides.getFields().forEach((k,v)->{
                if (!slots.containsKey(k) || !(program.getGlobals().get(slots.get(k)) instanceof Global.State))
                    throw new IllegalArgumentException("Unknown state "+k);
                write(slots.get(k),v);
            });
        }
        settle();
        String event = input.containsKey("event") ? ValueKt.text(input.get("event")) : "frame";
        if (event.equals("frame")) {
            for (Trigger t:program.getTriggers()) {
                if (t.getKind()==TriggerKind.FRAME) run(t.getAction(),root,Map.of("dt",num(dt)));
            }
        } else if (!event.equals("inspect")) gesture(event,input);
        settle();
        Map<String,Value> watch = new LinkedHashMap<>();
        if (input.get("watch") instanceof Lst requested) {
            for (Value name : requested.getItems()) {
                String k=ValueKt.text(name);
                if (!slots.containsKey(k)) throw new IllegalArgumentException("Unknown watch "+k);
                watch.put(k,budget.run(()->read(slots.get(k))));
            }
        }
        Value fps = program.getFps()!=null ? budget.eval(program.getFps(),root) : NONE;
        Lst ops = flag(input,"render",true) ? render() : new Lst(List.of());
        return new Obj(Map.of("watch",new Obj(watch),"ops",ops,"calls",new Lst(calls),"fps",fps));
    }

    public static void main(String[] args) throws IOException {
        if (args.length<1) throw new IllegalArgumentException("Expected widget.owl [locale]");
        Program p = Compiler.Companion.compile(Files.readString(Path.of(args[0])),args.length>1 ? args[1] : "es");
        for (String w:p.getWarnings()) System.err.println(w);
        MeiSmoke host = new MeiSmoke(p);
        var input = new BufferedReader(new InputStreamReader(System.in,StandardCharsets.UTF_8));
        var out = new PrintWriter(new OutputStreamWriter(System.out,StandardCharsets.UTF_8),true);
        String line;
        while ((line=input.readLine())!=null) {
            if (line.isBlank()) continue;
            Obj result = host.step(((Obj)JSON.parse(line)).getFields());
            String encoded = JSON.write(host.printable(result), MAX_LINE);
            if (encoded==null) throw new AssertionError("Oversized output");
            out.println(encoded);
        }
    }
}
