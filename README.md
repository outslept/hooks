<a href="https://ohooks.vercel.app">
  <img width="48" height="48" alt="ohooks" src="./app/icon1.png">
</a>

<pre>
 <b>ohooks</b>                                                                      88 hooks · mit
────────────────────────────────────────────────────────────────────────────────────────────

 what        88 React hooks you install as source,
             not as a dependency.

             You own the file: no package to upgrade, no wrapper around the
             browser API, nothing between you and the code except React.

────────────────────────────────────────────────────────────────────────────────────────────

 install     requires a shadcn project (components.json)

             npx shadcn@latest registry add @ohooks=https://ohooks.vercel.app/r/{name}.json
             npx shadcn@latest add @ohooks/use-local-storage

             useLocalStorage.ts lands in your hooks directory, together with
             any hooks it depends on.

────────────────────────────────────────────────────────────────────────────────────────────

 use         import { useLocalStorage } from "@/hooks/useLocalStorage";

             const [name, setName] = useLocalStorage("name", "anonymous");

────────────────────────────────────────────────────────────────────────────────────────────

 docs        <a href="https://ohooks.vercel.app">ohooks.vercel.app</a>
 registry    <a href="https://ohooks.vercel.app/r/registry.json">ohooks.vercel.app/r/registry.json</a>
 llms        <a href="https://ohooks.vercel.app/llms.txt">ohooks.vercel.app/llms.txt</a>

────────────────────────────────────────────────────────────────────────────────────────────

 license     <a href="./LICENSE">MIT</a>, once installed, the code is yours.

────────────────────────────────────────────────────────────────────────────────────────────
</pre>
