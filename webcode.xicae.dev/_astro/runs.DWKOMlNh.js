import{i as g}from"./rolldown-runtime.BEbyAHrr.js";import{_ as b,g as y,h as j,m as v,p as d,t as c}from"./opfs.BZRi3cyC.js";import{t as w}from"./vendor-jszip.DeTI_XU5.js";var S=g(w(),1),h={python:{name:"Python Multi-File App",description:"Entrypoint main.py with modular helper import & JSON data",files:[{name:"main.py",content:`# Python Multi-File Project Entrypoint
from math_helper import calculate_stats
import json

# Read data directly from project directory
with open('data.json', 'r') as f:
    config = json.load(f)

scores = config.get('scores', [])
avg, maximum = calculate_stats(scores)

print(f"Project: {config.get('project', 'Demo')}")
print(f"Loaded scores: {scores}")
print(f"Average: {avg:.2f} | Maximum: {maximum}")
`},{name:"math_helper.py",content:`# Modular Math Helper Module
def calculate_stats(numbers):
    """Calculates average and maximum from a list of numbers."""
    if not numbers:
        return 0.0, 0
    avg = sum(numbers) / len(numbers)
    return avg, max(numbers)
`},{name:"data.json",content:`{
  "project": "Student Performance Lab",
  "scores": [88, 92, 79, 95, 84, 91]
}
`}]},web:{name:"HTML/CSS/JS Web App",description:"Modern front-end project with HTML, CSS styling, and JavaScript logic",files:[{name:"index.html",content:`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Interactive Counter</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <div class="card">
    <h1>WebCode Project</h1>
    <p>Modular HTML, CSS & JavaScript</p>
    <div id="counter" class="counter">0</div>
    <div class="buttons">
      <button id="decrement">-</button>
      <button id="reset">Reset</button>
      <button id="increment">+</button>
    </div>
  </div>
  <script src="app.js"><\/script>
</body>
</html>
`},{name:"style.css",content:`body {
  font-family: system-ui, -apple-system, sans-serif;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  margin: 0;
  background: #0b0f19;
  color: #f8fafc;
}
.card {
  text-align: center;
  padding: 2.5rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 1.5rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
}
.counter {
  font-size: 3.5rem;
  font-weight: 700;
  margin: 1.5rem 0;
  color: #38bdf8;
}
.buttons button {
  padding: 0.6rem 1.2rem;
  font-size: 1.1rem;
  font-weight: 600;
  margin: 0 0.3rem;
  background: #2563eb;
  color: white;
  border: none;
  border-radius: 0.75rem;
  cursor: pointer;
}
`},{name:"app.js",content:`let count = 0;
const el = document.getElementById('counter');
document.getElementById('increment').addEventListener('click', () => { count++; el.textContent = count; });
document.getElementById('decrement').addEventListener('click', () => { count--; el.textContent = count; });
document.getElementById('reset').addEventListener('click', () => { count = 0; el.textContent = count; });
`}]},cpp:{name:"C++ Modular Program",description:"C++ program with modular header inclusion and helper algorithms",files:[{name:"main.cpp",content:`#include <iostream>
#include "math_utils.h"

int main() {
    int a = 24, b = 36;
    std::cout << "GCD of " << a << " and " << b << " is: " << gcd(a, b) << std::endl;
    std::cout << "LCM is: " << lcm(a, b) << std::endl;
    return 0;
}
`},{name:"math_utils.h",content:`#pragma once

inline int gcd(int a, int b) {
    while (b) { int t = b; b = a % b; a = t; }
    return a;
}

inline int lcm(int a, int b) {
    return (a / gcd(a, b)) * b;
}
`}]},javascript:{name:"JavaScript App",description:"Modern JS workspace with main module and helper utilities",files:[{name:"app.js",content:`const items = [2, 4, 6, 8];
const sum = items.reduce((a, b) => a + b, 0);
console.log("Sum:", sum);
`},{name:"utils.js",content:`export const double = (n) => n * 2;
`}]},typescript:{name:"TypeScript App",description:"Typed TS project with interfaces and entrypoint",files:[{name:"main.ts",content:'interface Task { id: number; label: string; }\nconst task: Task = { id: 1, label: "Ready" };\nconsole.log(`[${task.id}] ${task.label}`);\n'},{name:"types.ts",content:`export type Status = "idle" | "running" | "done";
`}]},rust:{name:"Rust Crate",description:"Modular Rust entry with helper module",files:[{name:"main.rs",content:`mod math;

fn main() {
    println!("Factorial 5 = {}", math::factorial(5));
}
`},{name:"math.rs",content:`pub fn factorial(n: u64) -> u64 {
    (1..=n).product()
}
`}]},go:{name:"Go Module",description:"Go package main with structured helpers",files:[{name:"main.go",content:`package main

import "fmt"

func main() {
	fmt.Println("Go workspace ready.")
}
`}]},c:{name:"C Native Program",description:"Standard C program with header module",files:[{name:"main.c",content:`#include <stdio.h>

int main(void) {
    printf("C Native Workspace\\n");
    return 0;
}
`}]},sqlite:{name:"SQLite Database",description:"Schema + seed data + analytical queries",files:[{name:"schema.sql",content:`CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT, role TEXT);
INSERT INTO users (name, role) VALUES ('Ada', 'admin'), ('Linus', 'dev');
SELECT * FROM users;
`}]},html:{name:"HTML/CSS/JS App",description:"Static web application with linked CSS and JS",files:[{name:"index.html",content:`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <main class="card">
    <h1>Live Web App</h1>
    <p id="msg">Ready</p>
  </main>
  <script src="app.js"><\/script>
</body>
</html>
`},{name:"style.css",content:`body{margin:0;background:#07080c;color:#e4e4e7;font-family:system-ui;display:grid;place-items:center;min-height:100vh;}.card{padding:24px;border:1px solid rgba(255,255,255,.12);border-radius:16px;text-align:center;}
`},{name:"app.js",content:`document.getElementById("msg").textContent = "JS connected";
`}]},markdown:{name:"Markdown Workspace",description:"Structured Markdown docs & notes",files:[{name:"README.md",content:`# Workspace Notes

- Edit Markdown on the left/top
- Press Run to inspect live preview
`}]},php:{name:"PHP Script",description:"PHP 8.3 WebAssembly project",files:[{name:"index.php",content:`<?php
$items = ["PHP", "8.3", "WASM"];
echo implode(" | ", $items) . "\\n";
`}]},lua:{name:"Lua Project",description:"Fast Lua 5.4 script",files:[{name:"main.lua",content:`local function greet(name)
  print("Hello, " .. name)
end
greet("Lua")
`}]},ruby:{name:"Ruby App",description:"Ruby 3.3 WASM script",files:[{name:"main.rb",content:`nums = [1, 2, 3, 4]
puts "Squares: #{nums.map { |n| n * n }}"
`}]},bash:{name:"Shell Script",description:"POSIX shell workspace",files:[{name:"script.sh",content:`#!/bin/bash
echo "Workspace: $(pwd)"
ls -la
`}]},blank:{name:"Blank Project",description:"Empty project canvas",files:[]}},m="webcode_projects_registry",f="webcode_active_project",P=class{projects=[];constructor(){this.loadRegistry()}loadRegistry(){const e=d.getItem(m);try{this.projects=e?JSON.parse(e):[]}catch{this.projects=[]}}saveRegistry(){const e=JSON.stringify(this.projects);d.setItem(m,e),typeof indexedDB<"u"&&y(m,e).catch(()=>{})}ensureDefaultProject(){if(!this.projects.some(e=>e.id==="default")){const e={id:"default",name:"default",template:"blank",description:"Default project",createdAt:Date.now(),updatedAt:Date.now()};this.projects.unshift(e),this.saveRegistry()}}getProjects(){return this.loadRegistry(),this.ensureDefaultProject(),[...this.projects].sort((e,t)=>e.id==="default"?-1:t.id==="default"?1:t.updatedAt-e.updatedAt)}getActiveProjectId(){return d.getItem(f)||"default"}getActiveProject(){const e=this.getActiveProjectId(),t=this.getProjects();return t.find(r=>r.id===e)||t[0]}setActiveProjectId(e){d.setItem(f,e||"default")}async createProject(e,t="blank"){this.loadRegistry(),this.ensureDefaultProject();const r=e.trim()||"Untitled Project",n=`${r.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||`proj-${Date.now()}`}-${Math.random().toString(36).substring(2,6)}`,a=h[t]||h.blank,i=Date.now();for(const s of a.files)await c.saveFile(`projects/${n}/${s.name}`,s.content);const o={id:n,name:r,template:t,description:a.description,createdAt:i,updatedAt:i};return this.projects.unshift(o),this.saveRegistry(),this.setActiveProjectId(n),o}async deleteProject(e){if(!e||e==="default"||e==="webcode")return!1;this.loadRegistry();const t=this.projects.findIndex(a=>a.id===e);if(t===-1)return!1;const r=await c.listFiles(),n=`projects/${e}/`;for(const a of r)a.startsWith(n)&&await c.deleteFile(a);return this.projects.splice(t,1),this.saveRegistry(),this.getActiveProjectId()===e&&this.setActiveProjectId(this.projects[0]?.id||"default"),!0}async exportProjectZip(e){const t=new Set(["default","webcode","bash","c","cpp","go","html","javascript","lua","markdown","php","python","ruby","rust","sqlite","typescript"]),r=await c.listFiles(),n=t.has(e),a=n?"":`projects/${e}/`,i=new S.default;let o=0;for(const s of r)if(n){if(s.startsWith("projects/"))continue;const l=await c.readFile(s);l!==null&&(i.file(s,l),o++)}else if(s.startsWith(a)){const l=s.slice(a.length),u=await c.readFile(s);u!==null&&l&&(i.file(l,u),o++)}return o===0&&i.file("README.txt","WebCode Empty Project"),await i.generateAsync({type:"blob"})}},A=new P,p=e=>"notebook.runs.v1:"+e,T=async e=>await j(p(e))??[],M=e=>v(p(e));async function x(e,t){await b(p(e),r=>{const n=[t,...r??[]].slice(0,20);let a=0;for(let i=0;i<n.length;i++)if(a+=(n[i].source?.length??0)+n[i].output.length,a>2e6)return n.slice(0,i);return n})}export{A as i,T as n,x as r,M as t};
