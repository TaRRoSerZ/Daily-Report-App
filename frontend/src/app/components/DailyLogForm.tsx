"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { FaUmbrellaBeach, FaPenNib, FaPaperPlane } from "react-icons/fa";
import { CONFIG } from "@/app/config";

export default function DailyLogForm() {
    const router = useRouter();
    const [report, setReport] = useState("");
    const [rate, setRate] = useState(5);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isWeekend, setIsWeekend] = useState(false);

    useEffect(() => {
        const today = new Date().getDay();
        if (today === 0 || today === 6) {
            setIsWeekend(true);
        }
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (isWeekend) return;

        setIsSubmitting(true);

        try {
            const response = await fetch(`${CONFIG.apiBaseUrl}/daily-log`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ report, rate: Number(rate) }),
            });

            if (response.ok) {
                setReport("");
                setRate(5);
                router.refresh();
            } else {
                alert("Erreur lors de l'envoi");
            }
        } catch (error) {
            console.error(error);
            alert("Erreur serveur");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isWeekend) {
        return (
            <div className="bg-blue-50 p-6 rounded-lg shadow-sm mb-8 border border-blue-100 text-center animate-fade-in">
                <h2 className="text-xl font-bold text-blue-600 mb-2 flex justify-center items-center gap-2">
                    Bon week-end ! <FaUmbrellaBeach />
                </h2>
                <p className="text-gray-600">Pas de rapport aujourd'hui. Profite bien et reviens lundi !</p>
            </div>
        );
    }

    return (
        <div className="bg-white p-6 rounded-lg shadow-md mb-8 border border-gray-200 transition-all hover:shadow-lg">
            <h2 className="text-xl font-bold mb-4 text-blue-600 flex items-center gap-2">
                <FaPenNib /> Ajouter le rapport du jour
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1 font-semibold">
                        Contenu (Markdown)
                    </label>
                    <textarea
                        value={report}
                        onChange={(e) => setReport(e.target.value)}
                        required
                        rows={4}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white text-gray-900 transition-all"
                        placeholder="- Tâche accomplie..."
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1 font-semibold">
                        Appréciation ({rate}/10)
                    </label>
                    <input
                        type="range"
                        min="0"
                        max="10"
                        value={rate}
                        onChange={(e) => setRate(Number(e.target.value))}
                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                </div>

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`w-full py-2 px-4 rounded-lg text-white font-bold flex justify-center items-center gap-2 transition-all active:scale-95 ${
                        isSubmitting ? "bg-gray-400" : "bg-blue-600 hover:bg-blue-700 shadow-md"
                    }`}
                >
                    {isSubmitting ? "Envoi..." : <><FaPaperPlane /> Envoyer</>}
                </button>
            </form>
        </div>
    );
}