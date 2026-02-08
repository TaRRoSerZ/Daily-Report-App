"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { useRouter } from "next/navigation";
import DailyLogForm from "./DailyLogForm";
import { CONFIG } from "@/app/config";
import {
    FaPen,
    FaSave,
    FaTimes,
    FaCheck,
    FaDownload,
    FaExclamationTriangle,
    FaCalendarAlt,
    FaWind
} from "react-icons/fa";

interface DailyLog {
    id: number;
    report: string;
    rate: number;
    createdAt: string;
}

const START_DATE = new Date(CONFIG.startDate);

function getStageWeekNumber(date: Date): number {
    const d = new Date(date.getTime());
    d.setHours(0, 0, 0, 0);
    const start = new Date(START_DATE.getTime());
    start.setHours(0, 0, 0, 0);
    const diffTime = d.getTime() - start.getTime();
    const weekNumber = Math.floor(diffTime / (1000 * 60 * 60 * 24 * 7)) + 1;
    return weekNumber > 0 ? weekNumber : 1;
}

export default function WeeklyDashboard({ logs }: { logs: DailyLog[] }) {
    const router = useRouter();
    const [selectedWeek, setSelectedWeek] = useState<string | null>(null);

    const [editingId, setEditingId] = useState<number | null>(null);
    const [editReport, setEditReport] = useState("");
    const [editRate, setEditRate] = useState(0);
    const [isSaving, setIsSaving] = useState(false);
    const [notification, setNotification] = useState<string | null>(null);

    const logsByWeek = logs.reduce((acc, log) => {
        const date = new Date(log.createdAt);
        const weekNum = getStageWeekNumber(date);
        const key = `Semaine ${weekNum}`;
        if (!acc[key]) acc[key] = [];
        acc[key].push(log);
        return acc;
    }, {} as Record<string, DailyLog[]>);

    const today = new Date();
    const currentDay = today.getDay();
    const currentWeekNum = getStageWeekNumber(today);
    const currentWeekKey = `Semaine ${currentWeekNum}`;

    if (!logsByWeek[currentWeekKey]) logsByWeek[currentWeekKey] = [];

    if (currentDay === 0 || currentDay === 6 || currentDay === 5) {
        const nextWeekKey = `Semaine ${currentWeekNum + 1}`;
        if (!logsByWeek[nextWeekKey]) logsByWeek[nextWeekKey] = [];
    }

    const weeks = Object.keys(logsByWeek).sort();
    const activeWeekKey = selectedWeek || weeks[weeks.length - 1] || currentWeekKey;

    let activeLogs = logsByWeek[activeWeekKey] || [];
    activeLogs = activeLogs.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

    const daysPresent = new Set(activeLogs.map((log) => new Date(log.createdAt).getDay()));
    const isWeekComplete = [1, 2, 3, 4, 5].every((day) => daysPresent.has(day));

    const showNotification = (message: string) => {
        setNotification(message);
        setTimeout(() => {
            setNotification(null);
        }, 3000);
    };

    const startEdit = (log: DailyLog) => {
        setEditingId(log.id);
        setEditReport(log.report);
        setEditRate(log.rate);
    };

    const cancelEdit = () => {
        setEditingId(null);
        setEditReport("");
        setEditRate(0);
    };

    const saveEdit = async (id: number) => {
        setIsSaving(true);
        try {
            const res = await fetch(`${CONFIG.apiBaseUrl}/daily-log/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    report: editReport,
                    rate: editRate,
                }),
            });

            if (res.ok) {
                setEditingId(null);
                router.refresh();
                showNotification("Modification enregistrée avec succès");
            } else {
                alert("Erreur lors de la modification");
            }
        } catch (error) {
            console.error(error);
            alert("Erreur serveur");
        } finally {
            setIsSaving(false);
        }
    };

    const downloadReport = () => {
        if (!activeWeekKey || !isWeekComplete) return;

        const title = `Rapport hebdomadaire - ${CONFIG.studentName} - ${activeWeekKey}`;
        let content = `# ${title}\n\n`;

        activeLogs.forEach((log) => {
            const date = new Date(log.createdAt).toLocaleDateString("fr-FR", {
                weekday: "long", day: "numeric", month: "long", year: "numeric",
            });
            const formattedDate = date.charAt(0).toUpperCase() + date.slice(1);

            content += `## ${formattedDate}\n`;
            content += `${log.report}\n`;
            content += `**Appréciation de la journée :** ${log.rate}/10\n\n`;
            content += `\n`;
        });

        const blob = new Blob([content], { type: "text/markdown" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${activeWeekKey.replace(/\s/g, "_")}.md`;
        a.click();
    };

    return (
        <div className="flex min-h-screen bg-gray-50 font-sans relative">
            <div className={`fixed top-5 left-1/2 transform -translate-x-1/2 z-50 transition-all duration-500 ease-in-out ${
                notification ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4 pointer-events-none"
            }`}>
                <div className="bg-green-600 text-white px-6 py-3 rounded-full shadow-lg flex items-center gap-3">
                    <FaCheck className="text-xl" />
                    <span className="font-medium">{notification}</span>
                </div>
            </div>

            <aside className="w-64 bg-white shadow-md p-6 fixed h-full overflow-y-auto z-10 border-r border-gray-100">
                <h2 className="text-xl font-bold mb-6 text-blue-700 flex items-center gap-3">
                    <FaCalendarAlt /> Mes Semaines
                </h2>
                <ul className="space-y-2">
                    {weeks.map((week) => (
                        <li key={week}>
                            <button
                                onClick={() => setSelectedWeek(week)}
                                className={`w-full text-left px-4 py-3 rounded-lg font-medium transition-all duration-300 ease-in-out ${
                                    activeWeekKey === week
                                        ? "bg-blue-600 text-white shadow-md translate-x-1"
                                        : "hover:bg-gray-100 text-gray-600 hover:text-blue-600 hover:translate-x-1"
                                }`}
                            >
                                {week}
                            </button>
                        </li>
                    ))}
                </ul>
            </aside>

            <main className="flex-1 p-10 ml-64 transition-all duration-500">
                <div className="flex justify-between items-center mb-8 border-b pb-4">
                    <h1 className="text-4xl font-extrabold text-gray-800 tracking-tight">{activeWeekKey}</h1>

                    {activeLogs.length > 0 && (
                        <div className="flex flex-col items-end">
                            <button
                                onClick={downloadReport}
                                disabled={!isWeekComplete}
                                className={`px-5 py-2.5 rounded-lg shadow-md flex items-center gap-2 font-bold transition-all duration-300 ease-in-out ${
                                    isWeekComplete
                                        ? "bg-green-600 hover:bg-green-700 text-white cursor-pointer hover:-translate-y-0.5"
                                        : "bg-gray-200 text-gray-400 cursor-not-allowed"
                                }`}
                            >
                                {isWeekComplete ? <FaDownload /> : <FaExclamationTriangle />}
                                {isWeekComplete ? "Télécharger le rapport" : "Semaine incomplète"}
                            </button>
                        </div>
                    )}
                </div>

                <div className="mb-10">
                    <DailyLogForm />
                </div>

                <div className="space-y-8">
                    {activeLogs.map((log) => (
                        <div key={log.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 ease-in-out group">

                            <div className="flex justify-between items-center mb-4 border-b border-gray-100 pb-3">
                                <h3 className="font-bold text-xl capitalize text-gray-800 flex items-center gap-2">
                                    <span className="w-1.5 h-6 bg-blue-500 rounded-full inline-block"></span>
                                    {new Date(log.createdAt).toLocaleDateString("fr-FR", {
                                        weekday: "long", day: "numeric", month: "long"
                                    })}
                                </h3>

                                {editingId !== log.id && (
                                    <button
                                        onClick={() => startEdit(log)}
                                        className="opacity-0 group-hover:opacity-100 bg-gray-50 hover:bg-blue-50 text-gray-500 hover:text-blue-600 px-3 py-2 rounded-lg transition-all duration-300 ease-in-out text-sm font-semibold flex items-center gap-2"
                                        title="Modifier ce rapport"
                                    >
                                        <FaPen /> Modifier
                                    </button>
                                )}
                            </div>

                            {editingId === log.id ? (
                                <div className="animate-[fadeIn_0.3s_ease-in-out] bg-gray-50 p-4 rounded-lg border border-blue-100">
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Votre rapport :</label>
                                    <textarea
                                        value={editReport}
                                        onChange={(e) => setEditReport(e.target.value)}
                                        className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent min-h-[200px] mb-4 text-gray-900 bg-white font-medium transition-all duration-200"
                                    />

                                    <div className="flex items-center gap-4 mb-6 bg-white p-3 rounded border border-gray-200">
                                        <label className="text-sm font-bold text-gray-700 whitespace-nowrap">Note : {editRate}/10</label>
                                        <input
                                            type="range"
                                            min="0"
                                            max="10"
                                            value={editRate}
                                            onChange={(e) => setEditRate(Number(e.target.value))}
                                            className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                                        />
                                    </div>

                                    <div className="flex justify-end gap-3">
                                        <button
                                            onClick={cancelEdit}
                                            className="px-4 py-2 bg-white text-gray-700 rounded-lg border border-gray-300 hover:bg-gray-50 font-medium flex items-center gap-2 transition-colors duration-200"
                                            disabled={isSaving}
                                        >
                                            <FaTimes /> Annuler
                                        </button>
                                        <button
                                            onClick={() => saveEdit(log.id)}
                                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-bold shadow-md flex items-center gap-2 transition-transform duration-200 active:scale-95"
                                            disabled={isSaving}
                                        >
                                            {isSaving ? "..." : <><FaSave /> Enregistrer</>}
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <div className="text-gray-700 leading-relaxed">
                                        <ReactMarkdown
                                            components={{
                                                h1: ({node, ...props}) => <h4 className="font-bold text-lg mt-4 mb-2 text-blue-900" {...props} />,
                                                h2: ({node, ...props}) => <h4 className="font-bold text-lg mt-4 mb-2 text-blue-900" {...props} />,
                                                h3: ({node, ...props}) => <h4 className="font-bold text-md mt-3 mb-1 text-gray-900" {...props} />,
                                                ul: ({node, ...props}) => <ul className="list-disc pl-5 mb-4 space-y-1 marker:text-blue-500" {...props} />,
                                                li: ({node, ...props}) => <li className="" {...props} />,
                                                p: ({node, ...props}) => <p className="mb-2" {...props} />,
                                            }}
                                        >
                                            {log.report}
                                        </ReactMarkdown>
                                    </div>

                                    <div className="mt-6 flex justify-end">
                        <span className={`text-sm font-bold px-3 py-1 rounded-full border transition-colors duration-300 ${
                            log.rate >= 8 ? "bg-green-50 text-green-700 border-green-200" :
                                log.rate >= 5 ? "bg-blue-50 text-blue-700 border-blue-200" :
                                    "bg-red-50 text-red-700 border-red-200"
                        }`}>
                          Note : {log.rate}/10
                        </span>
                                    </div>
                                </>
                            )}
                        </div>
                    ))}

                    {activeLogs.length === 0 && (
                        <div className="text-center py-16 bg-white rounded-xl border border-dashed border-gray-300 flex flex-col items-center justify-center text-gray-400">
                            <FaWind className="text-4xl mb-3 text-gray-300 animate-pulse" />
                            <p className="text-lg font-medium">Aucun rapport pour cette semaine, c'est calme... beaucoup trop calme...</p>
                        </div>
                    )}

                </div>
            </main>
        </div>
    );
}