// ==UserScript==
// @name         清空马院练习试卷
// @namespace    http://tampermonkey.net/
// @version      2026-06-05
// @description  可清空已选择的题目答案，专为马院定制。你还在为练习试卷写完之后重考时无法更新而感到烦恼么，本脚本专为解决此问题。
// @author       You
// @match        *://*.chaoxing.com/*

// @run-at       document-end
// ==/UserScript==

(function() {
    'use strict';
    const win = unsafeWindow;//为了调用超星自己的函数
    // 反调试（不动）
    Object.defineProperty(window, 'debugger', {
        configurable: false,
        enumerable: false,
        value: function(){}
    });
    const _Function = window.Function;
    window.Function = function(){
        let str = Array.from(arguments).join('');
        str = str.replace(/debugger;/gi,'');
        return _Function.apply(this, arguments);
    }

    //最重要的函数
    async function resetAllAnswer(){
        const sleep = ms => new Promise(r => setTimeout(r, ms));
        const liList = document.querySelectorAll('.questionLi');
        for (let li of liList) {
            const inputs = li.querySelectorAll('form input[name*="answer"]');
            for (let input of inputs) {
                input.value = '0';//发现只要赋值为非ABCD即可清空答案
                const name = input.name;
                const num = name.replace(/\D/g, '');
                const div = win.$("#sigleQuestionDiv_"+num);
                const callBack = function(){
                    win.checkSubmitButton();
                    win.changeQuestionCardColor(num);
                };//超星自己的函数需要调用，因为你只清空页面上的value不去调用submitForm函数的话，是无法正常保存的。
                win.submitForm(true, div, callBack);

                await sleep(800);
            }
            //仅消除样式
            const stemWrap = li.querySelector('.stem_answer');
            if (stemWrap) {
                stemWrap.querySelectorAll('div[aria-checked]').forEach(div=>{
                    div.removeAttribute('aria-checked');
                    const span = div.querySelector('span');
                    if(span) {
                        span.classList.remove('check_answer_dx');
                        span.classList.remove('check_answer');
                    }
                });
            }
        }
    }

    setTimeout(resetAllAnswer, 1500);

    // 按钮
    const btn = document.createElement('button');
    btn.innerText = '一键清空所有答题';
    Object.assign(btn.style,{
        position:'fixed',
        bottom:'30px',
        right:'20px',
        zIndex:'99999',
        padding:'8px 12px',
        background:'#007aff',
        color:'#fff',
        border:'none',
        borderRadius:'6px',
        cursor:'pointer'
    });
    btn.onclick = resetAllAnswer;
    document.body.appendChild(btn);
})();