import WeeklyDashboard from "./components/WeeklyDashboard";

interface DailyLog {
    id: number;
    report: string;
    rate: number;
    createdAt: string;
}

async function getDailyLogs() {
    const res = await fetch('http://localhost:3000/daily-log', { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch data');
    return res.json();
}

export default async function Home() {
    const logs: DailyLog[] = await getDailyLogs();
    return <WeeklyDashboard logs={logs} />;
}