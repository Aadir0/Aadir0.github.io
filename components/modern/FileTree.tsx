"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ChevronDown,
  ChevronRight,
  FileCode2,
  Folder,
  FolderOpen,
} from "lucide-react";
import type { FileTreeNode } from "@/data/modernProjects";

interface FileTreeProps {
  nodes: FileTreeNode[];
  title?: string;
}

function TreeNode({
  node,
  depth = 0,
}: {
  node: FileTreeNode;
  depth?: number;
}) {
  const [isOpen, setIsOpen] = useState(depth < 2);
  const shouldReduceMotion = useReducedMotion();

  const isFolder = node.type === "folder";
  const hasChildren = Boolean(node.children && node.children.length > 0);

  // Determine file type for icon coloring
  const getFileIcon = (name: string) => {
    const ext = name.split('.').pop()?.toLowerCase();
    if (['cs', 'js', 'ts', 'tsx', 'jsx'].includes(ext || '')) return 'code';
    if (['json', 'yaml', 'yml', 'toml', 'xml'].includes(ext || '')) return 'config';
    if (['md', 'txt', 'readme'].includes(ext || '')) return 'doc';
    if (['png', 'jpg', 'jpeg', 'gif', 'svg', 'webp'].includes(ext || '')) return 'image';
    if (['sh', 'bat', 'ps1', 'cmd'].includes(ext || '')) return 'script';
    if (['csproj', 'sln', 'gradle', 'pom.xml', 'package.json'].some(e => name.toLowerCase().includes(e))) return 'project';
    return 'code';
  };

  const getFileColor = (type: string) => {
    switch (type) {
      case 'code': return 'var(--accent-sage)';
      case 'config': return 'var(--accent-amber)';
      case 'doc': return 'var(--accent-teal)';
      case 'image': return 'var(--accent-rust)';
      case 'script': return '#8b5cf6';
      case 'project': return '#ec4899';
      default: return 'var(--text-muted)';
    }
  };

  return (
    <div className="min-w-0">
      {isFolder ? (
        <button
          type="button"
          onClick={() => hasChildren && setIsOpen((prev) => !prev)}
          aria-expanded={hasChildren ? isOpen : undefined}
          className={`flex w-full min-w-0 items-start gap-1.5 rounded px-1.5 py-1 text-left font-mono text-xs leading-relaxed transition-all duration-200 ${
            hasChildren
              ? "cursor-pointer text-neutral-200 hover:bg-white/[0.05] hover:text-white"
              : "cursor-default text-neutral-300"
          }`}
        >
          {hasChildren ? (
            <motion.span
              initial={false}
              animate={{ rotate: isOpen ? 90 : 0 }}
              transition={{ duration: 200, ease: [0.16, 1, 0.3, 1] }}
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-neutral-500 flex items-center justify-center"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </motion.span>
          ) : (
            <span className="w-3.5 shrink-0" />
          )}

          {isOpen && hasChildren ? (
            <FolderOpen
              className="mt-0.5 h-3.5 w-3.5 shrink-0"
              style={{ color: "var(--accent-amber)" }}
            />
          ) : (
            <Folder
              className="mt-0.5 h-3.5 w-3.5 shrink-0"
              style={{ color: isOpen ? "var(--accent-sage)" : "var(--text-muted)" }}
            />
          )}

          <span className="min-w-0 break-words text-neutral-100">{node.name}/</span>
          {hasChildren && (
            <span className="ml-auto font-mono text-[10px] text-neutral-600">
              {node.children!.length}
            </span>
          )}
        </button>
      ) : (
        <div className="flex min-w-0 items-start gap-1.5 rounded px-1.5 py-1 font-mono text-xs leading-relaxed">
          <span className="w-3.5 shrink-0" />
          <FileCode2
            className="mt-0.5 h-3.5 w-3.5 shrink-0"
            style={{ color: getFileColor(getFileIcon(node.name)) }}
          />
          <span className="min-w-0 break-words text-neutral-300">{node.name}</span>
          <span className="ml-auto font-mono text-[10px] text-neutral-600">
            {node.name.split('.').pop()?.toUpperCase() ?? 'FILE'}
          </span>
        </div>
      )}

      <AnimatePresence initial={false}>
        {isFolder && hasChildren && isOpen && (
          <motion.div
            initial={
              shouldReduceMotion ? { opacity: 1 } : { height: 0, opacity: 0 }
            }
            animate={{ height: "auto", opacity: 1 }}
            exit={
              shouldReduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }
            }
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="ml-3.5 overflow-hidden border-l border-white/5 pl-2"
          >
            {node.children!.map((child) => (
              <TreeNode
                key={`${node.name}/${child.name}`}
                node={child}
                depth={depth + 1}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function FileTree({ nodes, title = "Repository Structure" }: FileTreeProps) {
  if (!nodes || nodes.length === 0) {
    return (
      <div className="rounded-lg border border-white/10 bg-black/70 p-4 font-mono text-xs text-neutral-500">
        Repository structure unavailable.
      </div>
    );
  }

  return (
    <div className="h-auto rounded-lg border border-white/10 bg-black/70 p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2.5">
        <span className="font-mono text-[11px] uppercase tracking-wider text-neutral-400">
          {title}
        </span>
        <span className="font-mono text-[10px] text-neutral-600">GitHub</span>
      </div>
      <div className="space-y-0.5">
        {nodes.map((node) => (
          <TreeNode key={node.name} node={node} depth={0} />
        ))}
      </div>
    </div>
  );
}