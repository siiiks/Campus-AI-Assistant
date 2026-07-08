"use client";

import dynamic from "next/dynamic";
import { useMemo } from "react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";

import rehypeKatex from "rehype-katex";

import "katex/dist/katex.min.css";
import "highlight.js/styles/github.css";

const MDEditor = dynamic(
  () => import("@uiw/react-md-editor"),
  {
    ssr: false,
  }
);

interface Props {
  value: string;
  onChange: (value: string) => void;
  preview?: boolean;
}

export default function MarkdownEditor({
  value,
  onChange,
  preview = true,
}: Props) {
  const previewOptions = useMemo(
    () => ({
      components: {
        code(props: any) {
          return (
            <code {...props}>
              {props.children}
            </code>
          );
        },
      },
      remarkPlugins: [
        remarkGfm,
        remarkMath,
      ],
      rehypePlugins: [
        rehypeKatex,
      ],
    }),
    []
  );

  return (
    <div data-color-mode="light">

      <MDEditor
        value={value}
        onChange={(v) => onChange(v || "")}
        preview={preview ? "live" : "edit"}
        height={650}
        previewOptions={previewOptions}
      />

    </div>
  );
}