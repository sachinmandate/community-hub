import { useState, useEffect } from "react";
import { makeRequest } from "../../../axios";
import { PlusCircle, Eye, Pencil, Trash2, ArrowLeft } from "lucide-react";

const Skills = () => {
    const [skillName, setSkillName] = useState("");
    const [proficiency, setProficiency] = useState("");
    const [skills, setSkills] = useState([]);
    const [viewSkills, setViewSkills] = useState(false);
    const [loading, setLoading] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [formData, setFormData] = useState({
        skillName: "",
        proficiency: ""
    });

    const fetchSkills = async () => {
        try {
            const res = await makeRequest.get("/skills/my");

            if (res.data.status === "SUCCESS") {
                setSkills(res.data.data);
            }
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        if (viewSkills) fetchSkills();
    }, [viewSkills]);

    const handleAddSkill = async () => {
        if (!skillName.trim()) return;

        try {
            setLoading(true);

            const res = await makeRequest.post("/skills", {
                skillName,
                proficiency
            });

            if (res.data.status === "SUCCESS") {
                setSkillName("");
                setProficiency("");
                alert("Skill added successfully");
            }

        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (skill) => {
        setEditingId(skill.id);
        setFormData({
            skillName: skill.skillName,
            proficiency: skill.proficiency
        });
    };

    const handleUpdate = async () => {
        try {
            const res = await makeRequest.put(`/skills/${editingId}`, formData);

            if (res.data.status === "SUCCESS") {
                setEditingId(null);
                fetchSkills();
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this skill?")) return;

        try {
            const res = await makeRequest.delete(`/skills/${id}`);

            if (res.data.status === "SUCCESS") {
                fetchSkills();
            }
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="max-w-7xl mx-auto space-y-6">

            {/* ADD SKILL SCREEN */}
            {!viewSkills && (
                <>
                    <div>
                        <h2 className="text-3xl font-bold text-slate-800">Skills</h2>
                        <p className="text-slate-500 mt-1">
                            Add your professional skills.
                        </p>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-8 space-y-6">

                        <div className="flex gap-3">

                            <input
                                type="text"
                                placeholder="Skill (React, Java, Spring Boot...)"
                                value={skillName}
                                onChange={(e) => setSkillName(e.target.value)}
                                className="flex-1 p-3 border rounded-lg"
                            />

                            <input
                                type="text"
                                placeholder="Proficiency (ex: 80%)"
                                value={proficiency}
                                onChange={(e) => setProficiency(e.target.value)}
                                className="w-40 p-3 border rounded-lg"
                            />

                            <button
                                onClick={handleAddSkill}
                                disabled={loading}
                                className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-3 rounded-lg"
                            >
                                <PlusCircle size={18} />
                                {loading ? "Adding..." : "Add"}
                            </button>

                        </div>

                        <div className="pt-4 border-t border-slate-200 flex justify-between items-center">

                            <p className="text-slate-500">
                                Manage your added skills
                            </p>

                            <button
                                onClick={() => setViewSkills(true)}
                                className="flex items-center gap-2 bg-slate-800 text-white px-4 py-2 rounded-lg"
                            >
                                <Eye size={18} />
                                View Skills
                            </button>

                        </div>

                    </div>
                </>
            )}

            {/* VIEW SKILLS SCREEN */}
            {viewSkills && (
                <>
                    <div className="flex items-center gap-3">

                        <button
                            onClick={() => setViewSkills(false)}
                            className="p-2 bg-slate-200 rounded-lg"
                        >
                            <ArrowLeft size={18} />
                        </button>

                        <h2 className="text-3xl font-bold text-slate-800">
                            My Skills
                        </h2>

                    </div>

                    <div className="bg-white border rounded-xl shadow-sm">

                        <table className="w-full">

                            <thead className="bg-slate-50 border-b">
                                <tr>
                                    <th className="p-4 text-left">Skill</th>
                                    <th className="p-4 text-left">Proficiency</th>
                                    <th className="p-4 text-right">Actions</th>
                                </tr>
                            </thead>

                            <tbody>

                                {skills.map((skill) => (
                                    <tr key={skill.id} className="border-b">

                                        <td className="p-4">

                                            {editingId === skill.id ? (
                                                <input
                                                    value={formData.skillName}
                                                    onChange={(e) =>
                                                        setFormData({
                                                            ...formData,
                                                            skillName: e.target.value
                                                        })
                                                    }
                                                    className="border p-2 rounded"
                                                />
                                            ) : (
                                                skill.skillName
                                            )}

                                        </td>

                                        <td className="p-4">

                                            {editingId === skill.id ? (
                                                <input
                                                    value={formData.proficiency}
                                                    onChange={(e) =>
                                                        setFormData({
                                                            ...formData,
                                                            proficiency: e.target.value
                                                        })
                                                    }
                                                    className="border p-2 rounded"
                                                />
                                            ) : (
                                                skill.proficiency
                                            )}

                                        </td>

                                        <td className="p-4 flex justify-end gap-4">

                                            {editingId === skill.id ? (
                                                <button
                                                    onClick={handleUpdate}
                                                    className="bg-indigo-600 text-white px-3 py-1 rounded"
                                                >
                                                    Save
                                                </button>
                                            ) : (
                                                <button
                                                    onClick={() => handleEdit(skill)}
                                                    className="text-indigo-600"
                                                >
                                                    <Pencil size={18} />
                                                </button>
                                            )}

                                            <button
                                                onClick={() => handleDelete(skill.id)}
                                                className="text-red-600"
                                            >
                                                <Trash2 size={18} />
                                            </button>

                                        </td>

                                    </tr>
                                ))}

                            </tbody>

                        </table>

                    </div>
                </>
            )}

        </div>
    );
};

export default Skills;