import React from 'react';
import { Info } from 'lucide-react';
interface DemoNoticeProps {
  message: string;
  className?: string;
}
export function DemoNotice({
  message,
  className = ''
}: DemoNoticeProps) {
  return <div className={`bg-blue-50 border border-blue-200 rounded-xl p-3 flex items-start gap-2 ${className}`}>
      <Info className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
      <p className="text-sm text-blue-900">{message}</p>
    </div>;
}