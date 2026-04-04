import { AppColors, BorderRadius, Spacing } from "@/constants/theme";
import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/lib/firebase";
import { useRouter } from "expo-router";
import {
    addDoc,
    collection,
    doc,
    onSnapshot,
    query,
    setDoc,
    where
} from "firebase/firestore";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

interface Volunteer {
    username: string;
}

interface Task {
    id: string;
    work: string;
    time: string;
    location: string;
    assignedTo: string;
    status: string;
    dept: string;
}

export default function HeadScreen() {
    const { user, logout } = useAuth();
    const router = useRouter();

    // Tab state
    const [activeTab, setActiveTab] = useState<"volunteers" | "tasks" | "monitor">("tasks");

    // Volunteer form
    const [volUsername, setVolUsername] = useState("");
    const [volPassword, setVolPassword] = useState("");
    const [creatingVol, setCreatingVol] = useState(false);

    // Task form
    const [taskWork, setTaskWork] = useState("");
    const [taskTime, setTaskTime] = useState("");
    const [taskLocation, setTaskLocation] = useState("");
    const [taskAssignTo, setTaskAssignTo] = useState("");
    const [creatingTask, setCreatingTask] = useState(false);

    // Data
    const [volunteers, setVolunteers] = useState<Volunteer[]>([]);
    const [tasks, setTasks] = useState<Task[]>([]);

    // Guard
    useEffect(() => {
        if (!user || user.role !== "head") {
            router.replace("/");
        }
    }, [user]);

    // Listen to volunteers in this dept
    useEffect(() => {
        if (!user?.dept) return;
        const q = query(
            collection(db, "users"),
            where("dept", "==", user.dept),
            where("role", "==", "volunteer")
        );
        const unsub = onSnapshot(q, (snap) => {
            setVolunteers(snap.docs.map((d) => ({ username: d.id })));
        });
        return unsub;
    }, [user?.dept]);

    // Listen to tasks in this dept
    useEffect(() => {
        if (!user?.dept) return;
        const q = query(collection(db, "tasks"), where("dept", "==", user.dept));
        const unsub = onSnapshot(q, (snap) => {
            setTasks(
                snap.docs.map((d) => ({ id: d.id, ...d.data() } as Task))
            );
        });
        return unsub;
    }, [user?.dept]);

    const showAlert = (title: string, msg: string) => {
        if (Platform.OS === "web") {
            window.alert(`${title}: ${msg}`);
        } else {
            Alert.alert(title, msg);
        }
    };

    const handleAddVolunteer = async () => {
        if (!volUsername.trim() || !volPassword.trim()) {
            showAlert("Missing Fields", "Enter username and password");
            return;
        }
        setCreatingVol(true);
        try {
            const volId = volUsername.trim().toLowerCase();
            await setDoc(doc(db, "users", volId), {
                password: volPassword.trim(),
                role: "volunteer",
                dept: user!.dept,
            });
            setVolUsername("");
            setVolPassword("");
            showAlert("Success", `Volunteer "${volId}" added`);
        } catch (e: any) {
            showAlert("Error", e.message);
        } finally {
            setCreatingVol(false);
        }
    };

    const handleCreateTask = async () => {
        if (!taskWork.trim() || !taskAssignTo.trim()) {
            showAlert("Missing Fields", "Task description and volunteer are required");
            return;
        }
        setCreatingTask(true);
        try {
            await addDoc(collection(db, "tasks"), {
                work: taskWork.trim(),
                time: taskTime.trim() || "No time set",
                location: taskLocation.trim() || "No location set",
                assignedTo: taskAssignTo.trim().toLowerCase(),
                dept: user!.dept,
                status: "pending",
                createdBy: user!.username,
            });
            setTaskWork("");
            setTaskTime("");
            setTaskLocation("");
            setTaskAssignTo("");
            showAlert("Success", "Task created and assigned");
        } catch (e: any) {
            showAlert("Error", e.message);
        } finally {
            setCreatingTask(false);
        }
    };

    const handleLogout = () => {
        logout();
        router.replace("/");
    };

    const getStatusColor = (status: string) => {
        if (status === "doing") return AppColors.statusDoing;
        if (status === "done") return AppColors.statusDone;
        return AppColors.statusPending;
    };

    const getStatusEmoji = (status: string) => {
        if (status === "doing") return "🟡";
        if (status === "done") return "🟢";
        return "🔴";
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.headerTitle}>Dept Head</Text>
                    <Text style={styles.headerSubtitle}>
                        {user?.dept?.replace(/-/g, " ").toUpperCase()} • {user?.username}
                    </Text>
                </View>
                <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                    <Text style={styles.logoutText}>Logout</Text>
                </TouchableOpacity>
            </View>

            {/* Tabs */}
            <View style={styles.tabBar}>
                {(["tasks", "volunteers", "monitor"] as const).map((tab) => (
                    <TouchableOpacity
                        key={tab}
                        style={[styles.tab, activeTab === tab && styles.tabActive]}
                        onPress={() => setActiveTab(tab)}
                    >
                        <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                            {tab === "tasks" ? "📋 Tasks" : tab === "volunteers" ? "👥 Volunteers" : "📊 Monitor"}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* === ADD VOLUNTEER TAB === */}
                {activeTab === "volunteers" && (
                    <>
                        <View style={styles.card}>
                            <View style={styles.cardHeader}>
                                <Text style={styles.cardIcon}>👤</Text>
                                <Text style={styles.cardTitle}>Add Volunteer</Text>
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Username</Text>
                                <TextInput
                                    style={styles.input}
                                    value={volUsername}
                                    onChangeText={setVolUsername}
                                    placeholder="e.g. sarah"
                                    placeholderTextColor={AppColors.textMuted}
                                    autoCapitalize="none"
                                />
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Password</Text>
                                <TextInput
                                    style={styles.input}
                                    value={volPassword}
                                    onChangeText={setVolPassword}
                                    placeholder="Set a password"
                                    placeholderTextColor={AppColors.textMuted}
                                />
                            </View>

                            <TouchableOpacity
                                style={[styles.primaryButton, creatingVol && styles.buttonDisabled]}
                                onPress={handleAddVolunteer}
                                disabled={creatingVol}
                            >
                                {creatingVol ? (
                                    <ActivityIndicator color={AppColors.textPrimary} />
                                ) : (
                                    <Text style={styles.buttonText}>+ Add Volunteer</Text>
                                )}
                            </TouchableOpacity>
                        </View>

                        {/* Volunteer List */}
                        <Text style={styles.sectionTitle}>
                            Team Members ({volunteers.length})
                        </Text>
                        {volunteers.length === 0 ? (
                            <View style={styles.emptyCard}>
                                <Text style={styles.emptyIcon}>👥</Text>
                                <Text style={styles.emptyText}>No volunteers yet</Text>
                            </View>
                        ) : (
                            volunteers.map((v) => (
                                <View key={v.username} style={styles.volCard}>
                                    <Text style={styles.volAvatar}>
                                        {v.username.charAt(0).toUpperCase()}
                                    </Text>
                                    <Text style={styles.volName}>{v.username}</Text>
                                </View>
                            ))
                        )}
                    </>
                )}

                {/* === CREATE TASK TAB === */}
                {activeTab === "tasks" && (
                    <>
                        <View style={styles.card}>
                            <View style={styles.cardHeader}>
                                <Text style={styles.cardIcon}>📝</Text>
                                <Text style={styles.cardTitle}>Create Task</Text>
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Task Description</Text>
                                <TextInput
                                    style={[styles.input, styles.inputMultiline]}
                                    value={taskWork}
                                    onChangeText={setTaskWork}
                                    placeholder="e.g. Check badges at VIP door"
                                    placeholderTextColor={AppColors.textMuted}
                                    multiline
                                    numberOfLines={3}
                                />
                            </View>

                            <View style={styles.row}>
                                <View style={[styles.inputGroup, { flex: 1 }]}>
                                    <Text style={styles.label}>Time</Text>
                                    <TextInput
                                        style={styles.input}
                                        value={taskTime}
                                        onChangeText={setTaskTime}
                                        placeholder="e.g. 14:00-16:00"
                                        placeholderTextColor={AppColors.textMuted}
                                    />
                                </View>
                                <View style={{ width: Spacing.sm }} />
                                <View style={[styles.inputGroup, { flex: 1 }]}>
                                    <Text style={styles.label}>Location</Text>
                                    <TextInput
                                        style={styles.input}
                                        value={taskLocation}
                                        onChangeText={setTaskLocation}
                                        placeholder="e.g. Main Hall"
                                        placeholderTextColor={AppColors.textMuted}
                                    />
                                </View>
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Assign To (Volunteer Username)</Text>
                                <TextInput
                                    style={styles.input}
                                    value={taskAssignTo}
                                    onChangeText={setTaskAssignTo}
                                    placeholder="e.g. sarah"
                                    placeholderTextColor={AppColors.textMuted}
                                    autoCapitalize="none"
                                />
                            </View>

                            <TouchableOpacity
                                style={[styles.primaryButton, creatingTask && styles.buttonDisabled]}
                                onPress={handleCreateTask}
                                disabled={creatingTask}
                            >
                                {creatingTask ? (
                                    <ActivityIndicator color={AppColors.textPrimary} />
                                ) : (
                                    <Text style={styles.buttonText}>+ Create & Assign Task</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </>
                )}

                {/* === MONITOR TAB === */}
                {activeTab === "monitor" && (
                    <>
                        <Text style={styles.sectionTitle}>
                            Live Task Status ({tasks.length} tasks)
                        </Text>
                        {tasks.length === 0 ? (
                            <View style={styles.emptyCard}>
                                <Text style={styles.emptyIcon}>📊</Text>
                                <Text style={styles.emptyText}>No tasks created yet</Text>
                            </View>
                        ) : (
                            tasks.map((task) => (
                                <View key={task.id} style={styles.taskCard}>
                                    <View style={styles.taskHeader}>
                                        <Text style={styles.taskWork}>{task.work}</Text>
                                        <View
                                            style={[
                                                styles.statusBadge,
                                                { backgroundColor: getStatusColor(task.status) + "22" },
                                            ]}
                                        >
                                            <Text style={styles.statusEmoji}>
                                                {getStatusEmoji(task.status)}
                                            </Text>
                                            <Text
                                                style={[styles.statusText, { color: getStatusColor(task.status) }]}
                                            >
                                                {task.status.toUpperCase()}
                                            </Text>
                                        </View>
                                    </View>
                                    <View style={styles.taskDetails}>
                                        <Text style={styles.taskDetail}>⏰ {task.time}</Text>
                                        <Text style={styles.taskDetail}>📍 {task.location}</Text>
                                        <Text style={styles.taskDetail}>👤 {task.assignedTo}</Text>
                                    </View>
                                </View>
                            ))
                        )}
                    </>
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: AppColors.bgDark,
    },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingTop: 56,
        paddingHorizontal: Spacing.lg,
        paddingBottom: Spacing.md,
        backgroundColor: AppColors.bgCard,
        borderBottomWidth: 1,
        borderBottomColor: AppColors.border,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: "800",
        color: AppColors.textPrimary,
    },
    headerSubtitle: {
        fontSize: 13,
        color: AppColors.primaryLight,
        marginTop: 2,
        fontWeight: "600",
    },
    logoutBtn: {
        backgroundColor: "rgba(239, 68, 68, 0.15)",
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        borderRadius: BorderRadius.sm,
        borderWidth: 1,
        borderColor: "rgba(239, 68, 68, 0.3)",
    },
    logoutText: {
        color: AppColors.danger,
        fontWeight: "600",
        fontSize: 14,
    },
    tabBar: {
        flexDirection: "row",
        backgroundColor: AppColors.bgCard,
        paddingHorizontal: Spacing.md,
        paddingBottom: Spacing.sm,
        gap: Spacing.sm,
    },
    tab: {
        flex: 1,
        paddingVertical: Spacing.sm,
        paddingHorizontal: Spacing.sm,
        borderRadius: BorderRadius.sm,
        alignItems: "center",
        backgroundColor: "transparent",
    },
    tabActive: {
        backgroundColor: AppColors.primary + "33",
    },
    tabText: {
        color: AppColors.textSecondary,
        fontSize: 13,
        fontWeight: "600",
    },
    tabTextActive: {
        color: AppColors.primaryLight,
    },
    scroll: {
        flex: 1,
    },
    scrollContent: {
        padding: Spacing.lg,
        paddingBottom: Spacing.xxl,
    },
    card: {
        backgroundColor: AppColors.bgCard,
        borderRadius: BorderRadius.lg,
        padding: Spacing.lg,
        borderWidth: 1,
        borderColor: AppColors.border,
        marginBottom: Spacing.lg,
    },
    cardHeader: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: Spacing.lg,
    },
    cardIcon: {
        fontSize: 24,
        marginRight: Spacing.sm,
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: AppColors.textPrimary,
    },
    inputGroup: {
        marginBottom: Spacing.md,
    },
    label: {
        fontSize: 13,
        fontWeight: "600",
        color: AppColors.textSecondary,
        marginBottom: 6,
        textTransform: "uppercase",
        letterSpacing: 0.5,
    },
    input: {
        backgroundColor: AppColors.bgInput,
        borderRadius: BorderRadius.sm,
        paddingHorizontal: Spacing.md,
        paddingVertical: 14,
        fontSize: 16,
        color: AppColors.textPrimary,
        borderWidth: 1,
        borderColor: AppColors.border,
    },
    inputMultiline: {
        paddingTop: 14,
        minHeight: 80,
        textAlignVertical: "top",
    },
    row: {
        flexDirection: "row",
    },
    primaryButton: {
        backgroundColor: AppColors.primary,
        borderRadius: BorderRadius.sm,
        paddingVertical: 14,
        alignItems: "center",
        marginTop: Spacing.sm,
        shadowColor: AppColors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    buttonDisabled: {
        opacity: 0.6,
    },
    buttonText: {
        color: AppColors.textPrimary,
        fontWeight: "700",
        fontSize: 15,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: AppColors.textPrimary,
        marginBottom: Spacing.md,
    },
    emptyCard: {
        backgroundColor: AppColors.bgCard,
        borderRadius: BorderRadius.lg,
        padding: Spacing.xl,
        alignItems: "center",
        borderWidth: 1,
        borderColor: AppColors.border,
    },
    emptyIcon: {
        fontSize: 40,
        marginBottom: Spacing.sm,
    },
    emptyText: {
        color: AppColors.textSecondary,
        fontSize: 15,
    },
    volCard: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: AppColors.bgCard,
        borderRadius: BorderRadius.md,
        padding: Spacing.md,
        marginBottom: Spacing.sm,
        borderWidth: 1,
        borderColor: AppColors.border,
    },
    volAvatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: AppColors.primary + "44",
        color: AppColors.primaryLight,
        fontSize: 18,
        fontWeight: "700",
        textAlign: "center",
        lineHeight: 40,
        marginRight: Spacing.md,
        overflow: "hidden",
    },
    volName: {
        fontSize: 16,
        fontWeight: "600",
        color: AppColors.textPrimary,
    },
    taskCard: {
        backgroundColor: AppColors.bgCard,
        borderRadius: BorderRadius.md,
        padding: Spacing.md,
        marginBottom: Spacing.sm,
        borderWidth: 1,
        borderColor: AppColors.border,
    },
    taskHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
        marginBottom: Spacing.sm,
    },
    taskWork: {
        fontSize: 15,
        fontWeight: "600",
        color: AppColors.textPrimary,
        flex: 1,
        marginRight: Spacing.sm,
    },
    statusBadge: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: Spacing.sm,
        paddingVertical: 4,
        borderRadius: BorderRadius.full,
        gap: 4,
    },
    statusEmoji: {
        fontSize: 12,
    },
    statusText: {
        fontSize: 11,
        fontWeight: "700",
        letterSpacing: 0.5,
    },
    taskDetails: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: Spacing.md,
    },
    taskDetail: {
        fontSize: 13,
        color: AppColors.textSecondary,
    },
});
