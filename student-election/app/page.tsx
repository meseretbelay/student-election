"use client";
import { useState, useEffect } from "react";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ChartOptions,
} from "chart.js";
import ChartDataLabels from "chartjs-plugin-datalabels";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ChartDataLabels);

type Candidate = "Alice" | "Bob" | "Charlie";

interface User {
  username: string;
  password: string;
  hasVoted: boolean;
}

interface CandidateProfile {
  name: string;
  description: string;
  photoUrl: string;
}

interface VoteRecord {
  candidate: Candidate;
  username: string;
  date: string;
}

export default function ElectionPage() {
  const [votes, setVotes] = useState<Record<Candidate, number>>({
    Alice: 0,
    Bob: 0,
    Charlie: 0,
  });

  const [voteRecords, setVoteRecords] = useState<VoteRecord[]>([]);
  const [winner, setWinner] = useState("Waiting for all voters...");
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({ username: "", password: "" });

  const defaultUsers: User[] = [
    { username: "user1", password: "pass1", hasVoted: false },
    { username: "user2", password: "pass2", hasVoted: false },
    { username: "user3", password: "pass3", hasVoted: false },
  ];

  const [users, setUsers] = useState<User[]>(defaultUsers);

  const candidateProfiles: Record<Candidate, CandidateProfile> = {
    Alice: { name: "Alice", description: "Supports green initiatives.", photoUrl: "/images/alice.jpg" },
    Bob: { name: "Bob", description: "Focuses on student welfare.", photoUrl: "/images/bob.jpg" },
    Charlie: { name: "Charlie", description: "Improves academic resources.", photoUrl: "/images/charlie.jpg" },
  };

  // Load from localStorage
  useEffect(() => {
    const storedVotes = localStorage.getItem("votes");
    const storedUsers = localStorage.getItem("users");
    const storedRecords = localStorage.getItem("voteRecords");

    if (storedVotes) setVotes(JSON.parse(storedVotes));
    if (storedUsers) setUsers(JSON.parse(storedUsers));
    if (storedRecords) setVoteRecords(JSON.parse(storedRecords));

    if (storedVotes && storedUsers) {
      const votesObj = JSON.parse(storedVotes);
      const usersArr = JSON.parse(storedUsers);
      const totalVoters = usersArr.length;
      const votedCount = usersArr.filter((u: User) => u.hasVoted).length;
      if (votedCount === totalVoters) calculateWinner(votesObj);
    }
  }, []);

  // Save votes/users/records and recalc winner
  useEffect(() => {
    localStorage.setItem("votes", JSON.stringify(votes));
    localStorage.setItem("users", JSON.stringify(users));
    localStorage.setItem("voteRecords", JSON.stringify(voteRecords));

    const totalVoters = users.length;
    const votedCount = users.filter(u => u.hasVoted).length;

    if (votedCount === totalVoters) calculateWinner(votes);
    else setWinner("Waiting for all voters...");
  }, [votes, users, voteRecords]);

  const handleLogin = () => {
    const user = users.find(
      (u) => u.username === formData.username && u.password === formData.password
    );
    if (!user) { alert("Invalid username or password"); return; }
    setCurrentUser(user);
  };

  const castVote = (candidate: Candidate) => {
    if (!currentUser) return;
    if (currentUser.hasVoted) { alert("You already voted!"); return; }

    const updatedVotes = { ...votes, [candidate]: votes[candidate] + 1 };
    setVotes(updatedVotes);

    const updatedUsers = users.map((u) =>
      u.username === currentUser.username ? { ...u, hasVoted: true } : u
    );
    setUsers(updatedUsers);

    const newRecord: VoteRecord = { candidate, username: currentUser.username, date: new Date().toLocaleString() };
    setVoteRecords([...voteRecords, newRecord]);

    setCurrentUser({ ...currentUser, hasVoted: true });
    alert("Vote submitted!");
  };

  const calculateWinner = (votesObj: Record<Candidate, number>) => {
    const maxVotes = Math.max(...Object.values(votesObj));
    const winners = (Object.keys(votesObj) as Candidate[]).filter(c => votesObj[c] === maxVotes);
    if (winners.length === 1) setWinner(winners[0]);
    else setWinner("Tie");
  };

  const resetElection = () => {
    if (!confirm("Are you sure you want to reset the election?")) return;
    setVotes({ Alice: 0, Bob: 0, Charlie: 0 });
    setUsers(defaultUsers);
    setVoteRecords([]);
    setCurrentUser(null);
    setWinner("Waiting for all voters...");
    localStorage.removeItem("votes");
    localStorage.removeItem("users");
    localStorage.removeItem("voteRecords");
  };

  // Chart colors highlight winner in green, tie in yellow
  const chartColors = Object.keys(votes).map((c) => {
    if (winner === "Tie") return "yellow";
    return c === winner ? "green" : "#1f77b4";
  });

  const chartData = {
    labels: Object.keys(votes),
    datasets: [{ label: "Votes", data: Object.values(votes), backgroundColor: chartColors }],
  };

  const chartOptions: ChartOptions<"bar"> = {
    responsive: true,
    plugins: {
      legend: { display: false },
      datalabels: {
        color: "black",
        anchor: "end",
        align: "end",
        font: { weight: "bold", size: 14 },
      },
    },
    animation: { duration: 800 },
  };

  return (
    <main style={{ padding: 40, fontFamily: "Arial" }}>
      <h1>🗳 Student Election</h1>
      <h2>Winner: {winner}</h2>

      <button
        onClick={resetElection}
        style={{ marginBottom: 20, padding: "8px 16px", backgroundColor: "red", color: "white", border: "none", cursor: "pointer" }}
      >
        Reset Election
      </button>

      {!currentUser ? (
        <div>
          <h3>Login to Vote</h3>
          <input type="text" placeholder="Username" value={formData.username} onChange={(e) => setFormData({ ...formData, username: e.target.value })} style={{ padding: 10, margin: 5 }} />
          <br />
          <input type="password" placeholder="Password" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} style={{ padding: 10, margin: 5 }} />
          <br />
          <button onClick={handleLogin} style={{ padding: "10px 20px", marginTop: 10 }}>Login</button>
        </div>
      ) : (
        <div>
          <h3>Welcome, {currentUser.username}</h3>
          {currentUser.hasVoted ? <p style={{ color: "green", fontWeight: "bold" }}>You have already voted ✔</p> : <p>You can vote for ONE candidate</p>}

          <div style={{ marginTop: 20 }}>
            {(["Alice", "Bob", "Charlie"] as Candidate[]).map((c) => {
              const profile = candidateProfiles[c];
              return (
                <div key={c} style={{ marginBottom: 20, border: "1px solid #ccc", padding: 10 }}>
                  <h4>{profile.name}</h4>
                  <img src={profile.photoUrl} alt={profile.name} width={120} />
                  <p style={{ fontStyle: "italic" }}>{profile.description}</p>
                  <p>Votes: {votes[c]}</p>
                  <button disabled={currentUser.hasVoted} onClick={() => castVote(c)} style={{ padding: "6px 14px", marginTop: 5, backgroundColor: currentUser.hasVoted ? "gray" : "blue", color: "white" }}>
                    {currentUser.hasVoted ? "Already Voted" : "Vote"}
                  </button>
                </div>
              );
            })}
          </div>

          <h3>{users.filter(u => u.hasVoted).length} / {users.length} voted</h3>

          <h4>Vote History:</h4>
          <ul>
            {voteRecords.map((v, i) => <li key={i}>{v.username} voted for {v.candidate} at {v.date}</li>)}
          </ul>

          <div style={{ maxWidth: 400, marginTop: 40 }}>
            <Bar data={chartData} options={chartOptions} plugins={[ChartDataLabels]} />
          </div>
        </div>
      )}
    </main>
  );
}
