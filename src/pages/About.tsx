import { Brain, Camera, Boxes, Target } from "lucide-react";

export default function About() {
    return (
        <div className="min-h-screen bg-slate-950 text-white px-8 py-16">

            <div className="max-w-5xl mx-auto">

                <p className="text-cyan-400 font-semibold mb-4">
                    ABOUT OUR PROJECT
                </p>

                <h1 className="text-4xl md:text-5xl font-bold mb-8">
                    About <span className="text-cyan-400">AegisVision</span>
                </h1>

                <p className="text-slate-300 text-lg leading-8 mb-12">
                    AegisVision is an AI-powered shelf inventory monitoring
                    and warehouse reconciliation system. It uses computer
                    vision and intelligent analysis to monitor retail shelves,
                    detect products, identify stock shortages and improve
                    inventory management.
                </p>

                <h2 className="text-3xl font-bold mb-8">Our Objectives</h2>

                <div className="grid md:grid-cols-2 gap-6">

                    {[
                        { icon: Camera, title: "Smart Monitoring", text: "Monitor retail shelves using CCTV cameras." },
                        { icon: Brain, title: "AI Detection", text: "Use artificial intelligence for product detection." },
                        { icon: Boxes, title: "Inventory Management", text: "Track product availability and stock levels." },
                        { icon: Target, title: "Accurate Auditing", text: "Identify empty shelves and inventory mismatches." }
                    ].map((item, index) => (
                        <div key={index} className="bg-slate-900 border border-slate-800 p-7 rounded-xl">
                            <item.icon size={35} className="text-cyan-400 mb-4" />
                            <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                            <p className="text-slate-400">{item.text}</p>
                        </div>
                    ))}

                </div>

            </div>
        </div>
    );
}