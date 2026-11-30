import React from "react";
import { AlertTriangle } from "lucide-react";

export const SafetyBanner: React.FC = () => {
  return (
    <div className="safety">
      <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
      <div>
        <strong>RESEARCH PROTOTYPE</strong>
        <span>
          Results use synthetic scenes only. “No obstruction detected” is not a
          safety certification and does not establish real-world conditions.
        </span>
      </div>
      <span className="safety-lock">NOT FOR LIFE SAFETY</span>
    </div>
  );
};
