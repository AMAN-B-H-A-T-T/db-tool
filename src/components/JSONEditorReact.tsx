import { useEffect, useRef } from "react";
import {
  JSONEditor,
  type JSONEditorPropsOptional,
  type Content,
} from "vanilla-jsoneditor";
import "./JSONEditor.css";

interface Props extends JSONEditorPropsOptional {
  content: Content;
}

export default function JSONEditorReact(props: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<any>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    editorRef.current = new (JSONEditor as any)({
      target: containerRef.current,
      props,
    });

    return () => {
      if (editorRef.current) {
        editorRef.current.destroy();
        editorRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.updateProps(props);
    }
  }, [props]);

  return <div className="jse-react jse-theme-dark" ref={containerRef} />;
}
