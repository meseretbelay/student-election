"use client";

import { useState, useEffect } from "react";
import { Candidate, loadCandidates } from "../../../lib/storage";
import ResultsChart from "../../../components/ResultsChart";

export default function Dashboard() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);

  useEffect(() => {
    setCandidates(loadCandidates());
  }, []);

  return (
    <div className="min-h-screen p-8 bg-gray-50">
      <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>
      <ResultsChart candidates={candidates} />
    </div>
  );
}
