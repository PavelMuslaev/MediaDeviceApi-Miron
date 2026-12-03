"use client";
import { useEffect, useRef } from "react";
export function SuccessMessage({ message }: { message: string }) {
  const element = useRef<HTMLDivElement>(null);
  useEffect(() => {
    element.current?.focus();
  }, []);
  return (
    <div ref={element} className="notice success" tabIndex={-1} role="status">
      {message}
    </div>
  );
}
