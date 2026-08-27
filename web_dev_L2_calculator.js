// Calculator logic without eval() — tokeniser, shunting-yard, RPN evaluator
(function(){
  const displayEl = document.getElementById('display');
  const exprEl = document.getElementById('expression');
  const keys = document.querySelectorAll('.btn');

  let expr = ''; // infix expression string

  function updateDisplay(){
    exprEl.textContent = expr;
    displayEl.textContent = expr === '' ? '0' : expr;
  }

  function appendNumber(n){
    // prevent multiple leading zeros
    if(expr.endsWith(' 0') && n === '0') return;
    expr += n;
    updateDisplay();
  }

  function appendDecimal(){
    // prevent multiple decimals in current number
    const tokens = tokenize(expr);
    const last = tokens[tokens.length-1];
    if(!last || last.type !== 'number'){
      expr += '0.';
    } else if(last.value.indexOf('.') === -1){
      expr += '.';
    }
    updateDisplay();
  }

  function appendOperator(op){
    if(expr === ''){
      // allow unary minus
      if(op === '-') { expr = '-'; updateDisplay(); }
      return;
    }
    // replace trailing operator
    if(/[*\/\+\-]$/.test(expr)){
      expr = expr.slice(0,-1) + op;
    } else {
      expr += op;
    }
    updateDisplay();
  }

  function clearAll(){ expr = ''; updateDisplay(); }

  function backspace(){
    if(expr.length === 0) return;
    expr = expr.slice(0,-1);
    updateDisplay();
  }

  // Tokenizer: returns array of tokens {type:'number'|'operator', value: string}
  function tokenize(s){
    const tokens = [];
    let i = 0;
    while(i < s.length){
      const ch = s[i];
      if(ch === ' ') { i++; continue; }
      if(isDigit(ch) || ch === '.'){
        let j = i+1;
        while(j < s.length && (isDigit(s[j]) || s[j] === '.')) j++;
        tokens.push({type:'number', value: s.slice(i,j)});
        i = j; continue;
      }
      if(ch === '-' ){
        // unary minus if at start or after operator
        const prev = tokens[tokens.length-1];
        if(!prev || prev.type === 'operator'){
          // parse number after unary minus
          let j = i+1;
          if(j < s.length && (isDigit(s[j]) || s[j] === '.')){
            while(j < s.length && (isDigit(s[j]) || s[j] === '.')) j++;
            tokens.push({type:'number', value: s.slice(i,j)});
            i = j; continue;
          } else {
            tokens.push({type:'operator', value: '-'});
            i++; continue;
          }
        }
      }
      if(isOperator(ch)){
        tokens.push({type:'operator', value: ch});
        i++; continue;
      }
      // unknown char: skip
      i++;
    }
    return tokens;
  }

  function isDigit(c){ return /[0-9]/.test(c); }
  function isOperator(c){ return ['+','-','*','/'].includes(c); }

  // Shunting-yard to convert to RPN (array of tokens)
  function toRPN(tokens){
    const out = [];
    const ops = [];
    const prec = { '+':1, '-':1, '*':2, '/':2 };
    for(const t of tokens){
      if(t.type === 'number') out.push(t);
      else if(t.type === 'operator'){
        while(ops.length > 0 && prec[ops[ops.length-1].value] >= prec[t.value]){
          out.push(ops.pop());
        }
        ops.push(t);
      }
    }
    while(ops.length) out.push(ops.pop());
    return out;
  }

  // Evaluate RPN
  function evalRPN(rpn){
    const stack = [];
    for(const t of rpn){
      if(t.type === 'number') stack.push(parseFloat(t.value));
      else if(t.type === 'operator'){
        const b = stack.pop();
        const a = stack.pop();
        if(a === undefined || b === undefined) return {error:'Malformed expression'};
        let r = null;
        switch(t.value){
          case '+': r = a + b; break;
          case '-': r = a - b; break;
          case '*': r = a * b; break;
          case '/':
            if(b === 0) return {error:'Error: Division by zero'};
            r = a / b; break;
        }
        stack.push(r);
      }
    }
    if(stack.length !== 1) return {error:'Malformed expression'};
    return {value: stack[0]};
  }

  function evaluateExpression(){
    const tokens = tokenize(expr);
    if(tokens.length === 0) return;
    const rpn = toRPN(tokens);
    const res = evalRPN(rpn);
    if(res.error){
      displayEl.textContent = res.error;
    } else {
      displayEl.textContent = String(res.value);
      expr = String(res.value);
    }
    exprEl.textContent = expr;
  }

  // Attach listeners
  keys.forEach(btn => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.action;
      const val = btn.dataset.value;
      if(action === 'number') appendNumber(val);
      else if(action === 'decimal') appendDecimal();
      else if(action === 'operator') appendOperator(val);
      else if(action === 'clear') clearAll();
      else if(action === 'backspace') backspace();
      else if(action === 'equals') evaluateExpression();
    });
  });

  // init
  updateDisplay();

  // expose for debugging (optional)
  window._calc = {tokenize, toRPN, evalRPN};

})();
