class VMEngine {
    constructor(options) {
        this.options = options || {};
        this.constantPoolEncryption = this.options.constantPoolEncryption !== false;
        const baseOpcodes = [ "PUSH_CONST", "PUSH_VAR", "STORE_VAR", "ADD", "SUB", "MUL", "DIV", "MOD", "EQ", "SEQ", "NEQ", "SNEQ", "LT", "LTE", "GT", "GTE", "LOG_AND", "LOG_OR", "NOT", "NEG", "POP", "RET", "JMP", "JMP_IF_FALSE", "GET_PROP", "SET_PROP", "CALL", "DEBUGGER", "NOP", "JUNK", "CHECK_ENV", "TRAP" ];
        this.OP = {};
        this.REV_OP = {};
        let availableCodes = [];
        for (let i = 0; i < 256; i++) availableCodes.push(i);
        availableCodes.sort((() => Math.random() - .5));
        baseOpcodes.forEach(((op, index) => {
            let code = availableCodes[index];
            this.OP[op] = code;
            this.REV_OP[code] = op;
        }));
        for (let i = baseOpcodes.length; i < 256; i++) {
            this.REV_OP[availableCodes[i]] = "JUNK_TRAP";
        }
        this.initialStateKey = Math.floor(Math.random() * 240) + 13;
    }
    compile(code) {
        const ast = acorn.parse(code, {
            ecmaVersion: 2020,
            sourceType: "script"
        });
        const self = this;
        function walk(node, parent, keyInParent) {
            if (!node || typeof node !== "object") return;
            if (node.type === "FunctionDeclaration" || node.type === "FunctionExpression") {
                try {
                    const {bytecode: bytecode, constantPool: constantPool, params: params} = self.compileFunction(node);
                    node.body = self.generateRuntimeAST(bytecode, constantPool, params);
                    return;
                } catch (e) {
                    console.error(e);
                }
            }
            for (let key in node) {
                if (Array.isArray(node[key])) node[key].forEach(((child, i) => walk(child, node, i))); else walk(node[key], node, key);
            }
        }
        walk(ast, null, null);
        return astring.generate(ast);
    }
    compileFunction(funcNode) {
        let bytecode = [];
        let constantPool = [];
        let params = funcNode.params.map((p => p.name));
        let locals = [];
        function findLocals(node) {
            if (!node || typeof node !== "object") return;
            if (node.type === "VariableDeclaration") {
                node.declarations.forEach((decl => {
                    if (decl.id.type === "Identifier") {
                        locals.push(decl.id.name);
                    }
                }));
            }
            if (node.type === "FunctionDeclaration" || node.type === "FunctionExpression" || node.type === "ArrowFunctionExpression") {
                return;
            }
            for (let key in node) {
                if (Array.isArray(node[key])) node[key].forEach(findLocals); else findLocals(node[key]);
            }
        }
        findLocals(funcNode.body);
        function getCP(val) {
            let idx = constantPool.indexOf(val);
            if (idx === -1) {
                idx = constantPool.length;
                constantPool.push(val);
            }
            return idx;
        }
        const self = this;
        function visit(node) {
            if (!node) return;
            switch (node.type) {
              case "Literal":
                bytecode.push(self.OP.PUSH_CONST, getCP(node.value));
                break;

              case "Identifier":
                bytecode.push(self.OP.PUSH_VAR, getCP(node.name));
                break;

              case "BinaryExpression":
                visit(node.left);
                visit(node.right);
                const binOps = {
                    "+": "ADD",
                    "-": "SUB",
                    "*": "MUL",
                    "/": "DIV",
                    "%": "MOD",
                    "==": "EQ",
                    "===": "SEQ",
                    "!=": "NEQ",
                    "!==": "SNEQ",
                    "<": "LT",
                    "<=": "LTE",
                    ">": "GT",
                    ">=": "GTE"
                };
                if (!binOps[node.operator]) throw new Error("Unsupported BinOp");
                bytecode.push(self.OP[binOps[node.operator]]);
                break;

              case "LogicalExpression":
                visit(node.left);
                visit(node.right);
                if (node.operator === "&&") bytecode.push(self.OP.LOG_AND); else if (node.operator === "||") bytecode.push(self.OP.LOG_OR); else throw new Error("Unsupported LogOp");
                break;

              case "UnaryExpression":
                visit(node.argument);
                if (node.operator === "!") bytecode.push(self.OP.NOT); else if (node.operator === "-") bytecode.push(self.OP.NEG); else throw new Error("Unsupported UnaryOp");
                break;

              case "AssignmentExpression":
                if (node.left.type === "Identifier") {
                    visit(node.right);
                    bytecode.push(self.OP.STORE_VAR, getCP(node.left.name));
                } else if (node.left.type === "MemberExpression") {
                    visit(node.left.object);
                    if (node.left.computed) visit(node.left.property); else bytecode.push(self.OP.PUSH_CONST, getCP(node.left.property.name));
                    visit(node.right);
                    bytecode.push(self.OP.SET_PROP);
                } else {
                    throw new Error("Unsupported Assignment");
                }
                break;

              case "ExpressionStatement":
                visit(node.expression);
                bytecode.push(self.OP.POP);
                break;

              case "VariableDeclaration":
                node.declarations.forEach((decl => {
                    if (decl.init) {
                        visit(decl.init);
                        bytecode.push(self.OP.STORE_VAR, getCP(decl.id.name));
                    }
                }));
                break;

              case "ReturnStatement":
                if (node.argument) visit(node.argument); else bytecode.push(self.OP.PUSH_CONST, getCP(undefined));
                bytecode.push(self.OP.RET);
                break;

              case "BlockStatement":
                node.body.forEach((stmt => visit(stmt)));
                break;

              case "IfStatement":
                visit(node.test);
                bytecode.push(self.OP.JMP_IF_FALSE);
                let patchFalse = bytecode.length;
                bytecode.push(0);
                visit(node.consequent);
                if (node.alternate) {
                    bytecode.push(self.OP.JMP);
                    let patchEnd = bytecode.length;
                    bytecode.push(0);
                    bytecode[patchFalse] = bytecode.length;
                    visit(node.alternate);
                    bytecode[patchEnd] = bytecode.length;
                } else {
                    bytecode[patchFalse] = bytecode.length;
                }
                break;

              case "WhileStatement":
                let loopStart = bytecode.length;
                visit(node.test);
                bytecode.push(self.OP.JMP_IF_FALSE);
                let patchEndW = bytecode.length;
                bytecode.push(0);
                visit(node.body);
                bytecode.push(self.OP.JMP, loopStart);
                bytecode[patchEndW] = bytecode.length;
                break;

              case "ForStatement":
                if (node.init) visit(node.init);
                let forStart = bytecode.length;
                let patchEndF = -1;
                if (node.test) {
                    visit(node.test);
                    bytecode.push(self.OP.JMP_IF_FALSE);
                    patchEndF = bytecode.length;
                    bytecode.push(0);
                }
                visit(node.body);
                if (node.update) {
                    visit(node.update);
                    bytecode.push(self.OP.POP);
                }
                bytecode.push(self.OP.JMP, forStart);
                if (patchEndF !== -1) bytecode[patchEndF] = bytecode.length;
                break;

              case "MemberExpression":
                visit(node.object);
                if (node.computed) visit(node.property); else bytecode.push(self.OP.PUSH_CONST, getCP(node.property.name));
                bytecode.push(self.OP.GET_PROP);
                break;

              case "CallExpression":
                visit(node.callee);
                node.arguments.forEach((arg => visit(arg)));
                bytecode.push(self.OP.CALL, node.arguments.length);
                break;

              default:
                throw new Error("Unsupported AST Node");
            }
        }
        visit(funcNode.body);
        bytecode.push(self.OP.PUSH_CONST, getCP(undefined));
        bytecode.push(self.OP.RET);
        let rollingKey = self.initialStateKey;
        let encryptedBC = [];
        for (let i = 0; i < bytecode.length; i++) {
            let original = bytecode[i];
            let encrypted = original ^ rollingKey;
            encryptedBC.push(encrypted);
            rollingKey = (rollingKey + original) % 256;
        }
        return {
            bytecode: encryptedBC,
            constantPool: constantPool,
            params: {
                envKeys: [ ...new Set([ ...params, ...locals ]) ],
                params: params
            }
        };
    }
    rc4Encrypt(key, str) {
        let s = [], j = 0, x, res = "";
        for (let i = 0; i < 256; i++) s[i] = i;
        for (let i = 0; i < 256; i++) {
            j = (j + s[i] + key.charCodeAt(i % key.length)) % 256;
            x = s[i];
            s[i] = s[j];
            s[j] = x;
        }
        let i = 0;
        j = 0;
        for (let y = 0; y < str.length; y++) {
            i = (i + 1) % 256;
            j = (j + s[i]) % 256;
            x = s[i];
            s[i] = s[j];
            s[j] = x;
            res += String.fromCharCode(str.charCodeAt(y) ^ s[(s[i] + s[j]) % 256]);
        }
        return btoa(res);
    }
    generateRuntimeAST(bytecode, constantPool, scopeData) {
        let cpStr = JSON.stringify(constantPool);
        if (this.constantPoolEncryption) {
            const rawCP = encodeURIComponent(JSON.stringify(constantPool));
            const encKey = Math.random().toString(36).substring(2, 14);
            const encryptedCP = this.rc4Encrypt(encKey, rawCP);
            let domainCheckStr = "";
            if (this.options.domainLock && this.options.domainLock.length > 0) {
                const doms = JSON.stringify(this.options.domainLock);
                domainCheckStr = `if(typeof location !== 'undefined') { var ds = ${doms}; var v = false; for(var k=0; k<ds.length; k++){ if(location.hostname.indexOf(ds[k]) > -1) v = true; } if(!v) _k = _k.split('').reverse().join(''); }`;
            }
            cpStr = `(function(){ \n                var _k = '${encKey}', _e = atob('${encryptedCP}'); \n                ${domainCheckStr}\n                if(typeof window === 'undefined' && typeof process !== 'undefined') { _k = _k.split('').reverse().join(''); }\n                var s=[],j=0,x,res='';\n                for(var i=0;i<256;i++) s[i]=i;\n                for(var i=0;i<256;i++){ j=(j+s[i]+_k.charCodeAt(i%_k.length))%256; x=s[i]; s[i]=s[j]; s[j]=x; }\n                i=0;j=0;\n                for(var y=0;y< _e.length;y++){\n                    i=(i+1)%256; j=(j+s[i])%256; x=s[i]; s[i]=s[j]; s[j]=x;\n                    res+=String.fromCharCode(_e.charCodeAt(y)^s[(s[i]+s[j])%256]);\n                }\n                try{ return JSON.parse(decodeURIComponent(res)); }catch(err){ return []; } \n            })()`;
        }
        let handlers = [];
        for (let i = 0; i < 256; i++) {
            handlers[i] = `function() {\n                var trap = [];\n                while(true) { \n                    trap.push(new Date().toString());\n                    if(trap.length > 1000) { try{ if(typeof window!=="undefined") window.location.reload(); }catch(e){} }\n                }\n            }`;
        }
        for (let code in this.REV_OP) {
            let op = this.REV_OP[code];
            let body = "";
            if (op === "JUNK_TRAP") {
                body = `\n                    var fake_b=S.pop(); \n                    var fake_a=S.pop(); \n                    S.push(fake_a ^ fake_b ^ rK); \n                    PC = Math.abs((PC + (typeof fake_a === 'number' ? fake_a : 1)) % BC.length);\n                `;
            } else {
                switch (op) {
                  case "PUSH_CONST":
                    body = `S.push(CP[readByte()]);`;
                    break;

                  case "PUSH_VAR":
                    body = `\n                        var n = CP[readByte()];\n                        var g = typeof globalThis !== "undefined" ? globalThis : (typeof window !== "undefined" ? window : global);\n                        var val;\n                        if (ENV.hasOwnProperty(n)) {\n                            val = ENV[n];\n                        } else if (n in g) {\n                            val = g[n];\n                            if (typeof val === "function") { val = val.bind(g); }\n                        } else {\n                            try { val = eval(n); } catch(e) { val = undefined; }\n                        }\n                        S.push(val);\n                    `;
                    break;

                  case "STORE_VAR":
                    body = `\n                        var n = CP[readByte()];\n                        if (ENV.hasOwnProperty(n)) {\n                            ENV[n] = S.pop();\n                        } else {\n                            var g = typeof globalThis !== "undefined" ? globalThis : (typeof window !== "undefined" ? window : global);\n                            g[n] = S.pop(); \n                        }\n                    `;
                    break;

                  case "ADD":
                    body = "var b=S.pop(),a=S.pop(); S.push(a+b);";
                    break;

                  case "SUB":
                    body = "var b=S.pop(),a=S.pop(); S.push(a-b);";
                    break;

                  case "MUL":
                    body = "var b=S.pop(),a=S.pop(); S.push(a*b);";
                    break;

                  case "DIV":
                    body = "var b=S.pop(),a=S.pop(); S.push(a/b);";
                    break;

                  case "MOD":
                    body = "var b=S.pop(),a=S.pop(); S.push(a%b);";
                    break;

                  case "EQ":
                    body = "var b=S.pop(),a=S.pop(); S.push(a==b);";
                    break;

                  case "SEQ":
                    body = "var b=S.pop(),a=S.pop(); S.push(a===b);";
                    break;

                  case "NEQ":
                    body = "var b=S.pop(),a=S.pop(); S.push(a!=b);";
                    break;

                  case "SNEQ":
                    body = "var b=S.pop(),a=S.pop(); S.push(a!==b);";
                    break;

                  case "LT":
                    body = "var b=S.pop(),a=S.pop(); S.push(a<b);";
                    break;

                  case "LTE":
                    body = "var b=S.pop(),a=S.pop(); S.push(a<=b);";
                    break;

                  case "GT":
                    body = "var b=S.pop(),a=S.pop(); S.push(a>b);";
                    break;

                  case "GTE":
                    body = "var b=S.pop(),a=S.pop(); S.push(a>=b);";
                    break;

                  case "LOG_AND":
                    body = "var b=S.pop(),a=S.pop(); S.push(a&&b);";
                    break;

                  case "LOG_OR":
                    body = "var b=S.pop(),a=S.pop(); S.push(a||b);";
                    break;

                  case "NOT":
                    body = "S.push(!S.pop());";
                    break;

                  case "NEG":
                    body = "S.push(-S.pop());";
                    break;

                  case "POP":
                    body = "S.pop();";
                    break;

                  case "RET":
                    body = "_ret_val = S.pop(); _ret_flag = true;";
                    break;

                  case "JMP":
                    body = `PC = readByte();`;
                    break;

                  case "JMP_IF_FALSE":
                    body = `var t=S.pop(); var target = readByte(); if(!t) PC = target;`;
                    break;

                  case "GET_PROP":
                    body = `\n                        var p=S.pop(), o=S.pop(); \n                        if (o === null || o === undefined) {\n                            S.push(undefined);\n                        } else {\n                            var val = o[p];\n                            S.push(typeof val === "function" ? val.bind(o) : val);\n                        }\n                    `;
                    break;

                  case "SET_PROP":
                    body = "var v=S.pop(), p=S.pop(), o=S.pop(); if (o) { o[p]=v; } S.push(v);";
                    break;

                  case "CALL":
                    body = `var argc=readByte(), args=[]; for(var i=0;i<argc;i++) args.unshift(S.pop()); var callee=S.pop(); S.push(callee.apply(null, args));`;
                    break;

                  case "DEBUGGER":
                    body = 'Function("debugger")();';
                    break;

                  case "NOP":
                    body = "";
                    break;

                  case "JUNK":
                    body = "S.push(Math.random().toString(36));";
                    break;

                  case "CHECK_ENV":
                    body = 'if (typeof window !== "undefined" && (window.outerWidth - window.innerWidth > 160 || window.outerHeight - window.innerHeight > 160)) { Function("debugger")(); PC = 999999; }';
                    break;

                  case "TRAP":
                    body = 'while(true){ try{Function("debugger")();}catch(e){} }';
                    break;
                }
            }
            handlers[code] = `function() { ${body} }`;
        }
        let envInit = scopeData.envKeys.map((k => {
            if (scopeData.params.includes(k)) {
                return `'${k}': arguments[${scopeData.params.indexOf(k)}]`;
            } else {
                return `'${k}': undefined`;
            }
        })).join(",");
        let antiFormat = `\n            var _t1 = new Date().getTime();\n            var _af = new RegExp("\\\n|\\\r");\n            var _fnStr = _gy_vm_run.toString();\n            if (_af.test(_fnStr) || _fnStr.indexOf("  ") !== -1) { \n                rK = (rK * 13) % 256; \n                if (BC.length > 0) BC[Math.floor(Math.random() * BC.length)] ^= 0xFF; \n            }\n            if (_gy_vm_run.name !== '_gy_vm_run') { rK = 0; }\n        `;
        let antiSandbox = `\n            (function() {\n                if (typeof window !== "undefined") {\n                    if (navigator.webdriver || window.callPhantom || window._phantom) {\n                        while(true){}\n                    }\n                    if (Function.prototype.toString.toString().indexOf("[native code]") === -1) {\n                        while(true){}\n                    }\n                }\n                if (typeof process !== "undefined" && process.versions && process.versions.node) {\n                    while(true){}\n                }\n                var _p = 0;\n                var _start = new Date().getTime();\n                for(var _i=0; _i<1000000; _i++) {\n                    _p = (_p + Math.random() * _i) % 999999;\n                }\n                if (new Date().getTime() - _start > 3000) {\n                    while(true){ _p++; }\n                }\n            })();\n        `;
        const stNext = Math.floor(Math.random() * 50) + 10;
        const stExec = stNext + 10;
        const stEnd = stExec + 10;
        const runtimeCode = `(function _gy_vm_run() {\n            ${antiSandbox}\n            var BC = ${JSON.stringify(bytecode)};\n            var CP = ${cpStr};\n            var ENV = {${envInit}};\n            var S = [];\n            var PC = 0;\n            var rK = ${this.initialStateKey}; \n            \n            function readByte() {\n                var enc = BC[PC++];\n                var dec = enc ^ rK;\n                rK = (rK + dec) % 256; \n                return dec;\n            }\n\n            var _H = [${handlers.join(",\n")}];\n            var _ret_flag = false;\n            var _ret_val;\n            \n            ${antiFormat}\n            var _s = ${stNext};\n            var _op = 0;\n            \n            while(_s !== ${stEnd} && PC < BC.length) {\n                try {\n                    if (new Date().getTime() - _t1 > 200) { rK = (rK ^ 0xAA); }\n                    switch(_s) {\n                        case ${stNext}:\n                            if (Math.random() < 0.001) Function("debugger")();\n                            _op = readByte();\n                            _s = ${stExec};\n                            break;\n                        case ${stExec}:\n                            _H[_op]();\n                            _s = _ret_flag ? ${stEnd} : ${stNext};\n                            break;\n                        default:\n                            _s = ${stEnd};\n                            break;\n                    }\n                } catch(ex) {\n                    if(ex.message && ex.message.indexOf('Maximum call stack') > -1) throw ex;\n                    S.push(null);\n                    _s = ${stNext}; \n                }\n            }\n            if (_ret_flag) return _ret_val;\n        })()`;
        const parsedExpression = acorn.parse(runtimeCode, {
            ecmaVersion: 2020
        }).body[0].expression;
        return {
            type: "BlockStatement",
            body: [ {
                type: "ReturnStatement",
                argument: parsedExpression
            } ]
        };
    }
}

window.GuyiLocalEngine = {
    async process(e) {
        try {
            let code = e.data.code;
            const options = e.data.options;
            if (typeof Terser !== "undefined") {
                try {
                    const minified = await Terser.minify(code, {
                        mangle: false,
                        compress: {
                            passes: 1,
                            dead_code: true,
                            drop_console: options.disableConsoleOutput
                        }
                    });
                    if (minified.code) code = minified.code;
                } catch (err) {
                    console.warn("Terser 压缩跳过:", err.message);
                }
            }
            if (options.use_vm && (options.vmMode === "virtualize" || options.vmMode === "hybrid")) {
                const vm = new VMEngine(options);
                code = vm.compile(code);
            }
            if (typeof JsConfuser !== "undefined") {
                code = await JsConfuser.obfuscate(code, {
                    target: "browser",
                    controlFlowFlattening: .5,
                    opaquePredicates: .5,
                    calculator: true,
                    stringConcealing: true,
                    dispatcher: true,
                    duplicateLiteralsRemoval: true,
                    globalConcealing: false,
                    renameVariables: false,
                    renameGlobals: false
                });
            }
            if (options.vmMode !== "virtualize") {
                options.controlFlowFlattening = true;
                options.controlFlowFlatteningThreshold = .5;
                options.deadCodeInjection = true;
                options.deadCodeInjectionThreshold = .4;
                options.stringArrayWrappersCount = 2;
                options.stringArrayCallsTransform = true;
                options.splitStrings = true;
                options.splitStringsChunkLength = 10;
                options.renameGlobals = false;
                code = JavaScriptObfuscator.obfuscate(code, options).getObfuscatedCode();
            }
            return {
                code: code
            };
        } catch (err) {
            return {
                error: err.message || "Local Engine Error"
            };
        }
    }
};
