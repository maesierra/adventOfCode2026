import {Solution} from './solution.js';
import TinyQueue from 'tinyqueue'


class Button {
    constructor(operation, a = undefined, b = undefined) {
        this.operation = operation;
        this.a = a ? Number.parseInt(a) : undefined;
        this.b = b ? Number.parseInt(b) : undefined;
    
    }

    toString() {
        switch (this.operation) {
            case 'set': 
                return `[${this.a}]`;
            case '*':
                return `[*${this.a}]`;
            case '/':
                return `[/${this.a}]`;
            case 'oct':
                return `[oct]`;
            case 'bksp':
                return `[bksp]`;
            case '->':
                return `[${this.a}->${this.b}]`;
        }
    }

    isNoop(display) {
        switch (this.operation) {
            case 'set': 
                return false;
            case '*':
            case '/':    
                return display == 0 || this.a == 1;                            
            case 'oct':
                return display < 8;
            case 'bksp':
                return display == 0;
            case '->':
                return !display.toString().includes(this.a.toString());
        }
    }
}

class FancyMicrowave {
    constructor(display) {
        this.display = display;
    }
    /**
     * 
     * @param {Button} button 
     */
    pushButton(button) {
        switch (button.operation) {
            case 'set': 
                this.display = Number.parseInt(`${this.display}${button.a}`);
                break;
            case '*':
                this.display *= button.a;
                break;
            case '/':
                this.display  = Math.floor(this.display / button.a);
                break;
            case 'oct':
                this.display = Number.parseInt(this.display.toString(8));
                break;
            case 'bksp':
                if (this.display > 0) {
                    let text = `${this.display}`;
                    text = text.substring(0, text.length - 1);
                    this.display = text ? Number.parseInt(text) : 0;
                }
                break;
            case '->':
                const text = `${this.display}`;
                this.display = Number.parseInt(text.replaceAll(button.a.toString(), button.b.toString()));
                break;
        }
    }

}

export class Solution5 extends Solution {

    
    parseButtons(input) {
        const buttons = [];
        input.toString('utf8').split("\n").forEach((line) => {
            if (!line.trim()) {
                return;
            }
            [...line.matchAll(/\[([*\/]?\d|oct|bksp|\d->\d)\]/g)].forEach(m => {
                let groups = /(?<a1>\d)(?<arrow>->)(?<b1>\d)|(?<op>[*\/]?)(?<a>\d)|(?<oct>oct)|(?<bksp>bksp)/.exec(m[1]).groups;
                if (groups.a != undefined) {
                    buttons.push(new Button(groups.op || 'set', groups.a));
                } else if (groups.oct) {
                    buttons.push(new Button("oct"));
                } else if (groups.bksp) {
                    buttons.push(new Button("bksp"));
                } else if (groups.arrow) {
                    buttons.push(new Button("->", groups.a1, groups.b1));
                }
            });


        });
        return buttons;
    }

       /**
     * 
     * @param {Buffer} input 
     * @param {Object} data 
     * @returns string
     */

    solvePart1(input, data={}) {        

        const buttons = this.parseButtons(input);
        const options = buttons
          .filter(b => !b.isNoop(0))
          .map(b => [b, [], 0])        
                
        const numbers = new Set();
        numbers.add(0);        
        while (options.length > 0) {
            const [button, pressed, display] = options.shift();                        
            let microwave = new FancyMicrowave(display);
            microwave.pushButton(button);
            numbers.add(microwave.display);
            // console.log(`${pressed.map(b => b.toString()).join(" ")} ${button.toString()} => ${microwave.display}`)
            if (pressed.length < 2) {
                buttons.forEach(b => {
                    if (!b.isNoop(microwave.display)) {
                        options.push([b, pressed.concat([button]), microwave.display])
                    }
                })
            }
        }        
        let res = 0;
        numbers.forEach(n => res+=n);
        return res.toString();
    }

    
   /**
     * 
     * @param {Buffer} input 
     * @param {Object} data 
     * @returns string
     */
    solvePart2(input, data={}) {
        const buttons = this.parseButtons(input);
        const numbers = new Set();
        numbers.add(0);
        
        const options = new TinyQueue([], (a, b) => {
            const [button1, display1] = a;
            const [button2, display2] = b;
            return display1 - display2;
        })
        buttons.filter(b => !b.isNoop(0)).forEach(b => {
            options.push([b, 0]);
        })
                
        let c = 0;  
        while (options.length > 0) {
            const [button, display] = options.pop();
            let microwave = new FancyMicrowave(display);
            microwave.pushButton(button);
            if (microwave.display > 9999) {
                continue;
            }
            if (!numbers.has(microwave.display)) {
                numbers.add(microwave.display);            
                buttons.forEach(b => {
                    if (!b.isNoop(microwave.display)) {
                        options.push([b, microwave.display])
                    }
                })
            }            
            if (c % 50 == 0) {
                console.log(`${c} => ${options.length} ${options.peek()}`);
            }
            c++;
            
        }        
        let res = 0;
        numbers.forEach(n => res+=n);
        return res.toString();
        
    }
}

