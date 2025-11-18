export interface Candidate {
    id: number;
    name: string;
    votes: number;
  }
  
  const CAND_KEY = "se_candidates";
  const VOTED_IDS_KEY = "se_voted_ids";
  const ADMIN_KEY = "se_admin_user";
  
  export function loadCandidates(): Candidate[] {
    const raw = localStorage.getItem("se_candidates"); // top-level code
    if (raw) return JSON.parse(raw) as Candidate[];
    return [
      { id: 1, name: "Alice", votes: 0 },
      { id: 2, name: "Bob", votes: 0 },
      { id: 3, name: "Charlie", votes: 0 },
    ];
  }
  
  export function saveCandidates(cands: Candidate[]) {
    localStorage.setItem(CAND_KEY, JSON.stringify(cands));
  }
  
  export function loadVotedIds(): string[] {
    const raw = localStorage.getItem(VOTED_IDS_KEY);
    if (raw) return JSON.parse(raw) as string[];
    return [];
  }
  
  export function saveVotedIds(ids: string[]) {
    localStorage.setItem(VOTED_IDS_KEY, JSON.stringify(ids));
  }
  
  export function saveAdmin(username: string, password: string) {
    localStorage.setItem(ADMIN_KEY, JSON.stringify({ username, password }));
  }
  
  export function loadAdmin(): { username: string; password: string } | null {
    const raw = localStorage.getItem(ADMIN_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  }
  