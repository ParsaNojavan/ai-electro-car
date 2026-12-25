"use client";

import { useMemo, useState } from "react";
import { ChevronDown, ChevronLeft, GitBranch } from "lucide-react";
import { SearchTreeNode } from "@/types/routing";

interface TreeItem extends SearchTreeNode {
  children: TreeItem[];
}

function buildHierarchy(nodes: SearchTreeNode[]): TreeItem | null {
  if (nodes.length === 0) return null;
  const map = new Map<number, TreeItem>();
  nodes.forEach((n) => map.set(n.id, { ...n, children: [] }));

  let root: TreeItem | null = null;
  map.forEach((item) => {
    if (item.parent_id === null) {
      root = item;
    } else {
      const parent = map.get(item.parent_id);
      if (parent) parent.children.push(item);
    }
  });
  return root;
}

function TreeNodeBranch({
  node,
  onlySolution,
}: {
  node: TreeItem;
  onlySolution: boolean;
}) {
  const [open, setOpen] = useState(node.depth < 3 || node.on_solution_path);

  const visibleChildren = onlySolution
    ? node.children.filter((c) => c.on_solution_path)
    : node.children;

  return (
    <div className="my-1 border-r border-zinc-200 pr-4 dark:border-zinc-800/80">
      <div
        onClick={() => visibleChildren.length > 0 && setOpen(!open)}
        className={`inline-flex flex-wrap items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs transition ${
          visibleChildren.length > 0 ? "cursor-pointer" : ""
        } ${
          node.on_solution_path
            ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200"
            : node.expanded
            ? "border-sky-500/35 bg-sky-500/5 text-zinc-800 dark:text-zinc-200"
            : "border-zinc-200 bg-white text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400"
        }`}
      >
        {visibleChildren.length > 0 ? (
          open ? (
            <ChevronDown className="h-3.5 w-3.5 text-zinc-400" />
          ) : (
            <ChevronLeft className="h-3.5 w-3.5 text-zinc-400" />
          )
        ) : (
          <span className="h-1.5 w-1.5 rounded-full bg-zinc-400 dark:bg-zinc-600" />
        )}

        <span className="font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
          #{node.id}
        </span>
        <span className="font-bold">
          ({node.city}, {node.battery}%)
        </span>
        <span className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
          {node.action}
        </span>
        <span className="font-mono text-[10px] text-amber-600 dark:text-amber-300">
          g={node.g}
        </span>
        {node.h !== null && (
          <span className="font-mono text-[10px] text-sky-600 dark:text-sky-300">
            h={node.h}
          </span>
        )}
        {node.f !== null && (
          <span className="font-mono text-[10px] font-bold text-emerald-600 dark:text-emerald-300">
            f={node.f}
          </span>
        )}
      </div>

      {open && visibleChildren.length > 0 && (
        <div className="mt-1">
          {visibleChildren.map((child) => (
            <TreeNodeBranch
              key={child.id}
              node={child}
              onlySolution={onlySolution}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function SearchTreeView({ nodes }: { nodes: SearchTreeNode[] }) {
  const [onlySolution, setOnlySolution] = useState(false);
  const root = useMemo(() => buildHierarchy(nodes), [nodes]);

  if (!root) return null;

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70 dark:shadow-none">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 text-sm font-bold text-zinc-900 dark:text-zinc-100">
          <GitBranch className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
          درخت جستجو ({nodes.length} گره تولیدشده)
        </h3>

        <div className="flex items-center gap-3 text-[11px]">
          <span className="flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-500" /> مسیر جواب
          </span>
          <span className="flex items-center gap-1 text-sky-700 dark:text-sky-300">
            <span className="h-2 w-2 rounded-full bg-sky-500" /> گسترش‌یافته
          </span>
          <span className="flex items-center gap-1 text-zinc-500 dark:text-zinc-400">
            <span className="h-2 w-2 rounded-full bg-zinc-400 dark:bg-zinc-600" /> در حاشیه
          </span>
          <button
            type="button"
            onClick={() => setOnlySolution((v) => !v)}
            className={`rounded-lg px-2.5 py-1 font-medium transition ${
              onlySolution
                ? "bg-emerald-500 text-white dark:text-zinc-950"
                : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
            }`}
          >
            {onlySolution ? "نمایش کل درخت" : "فقط مسیر جواب"}
          </button>
        </div>
      </div>

      <div className="max-h-[420px] overflow-auto rounded-xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800/80 dark:bg-zinc-950/70">
        <TreeNodeBranch node={root} onlySolution={onlySolution} />
      </div>
    </div>
  );
}