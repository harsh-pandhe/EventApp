import { AppColors, BorderRadius, Spacing } from "@/constants/theme";
import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/lib/firebase";
import { useRouter } from "expo-router";
import {
    collection,
    doc,
    onSnapshot,
    query,
    updateDoc,
    where,
} from "firebase/firestore";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

interface Task {
    id: string;
    work: string;
    time: string;
    location: string;
    assignedTo: string;
    status: string;
    dept: string;
    createdBy: string;
}

export default function VolunteerScreen() {
    const { user, logout } = useAuth();
    const router = useRouter();
    const [tasks, setTasks] = useState<Task[]>([]);
    const [updatingId, setUpdatingId] = useState<string | null>(null);

    // Guard
    useEffect(() => {
        if (!user || user.role !== "volunteer") {
            router.replace("/");
        }
    }, [user]);

    // Listen to assigned tasks
    useEffect(() => {
        if (!user?.username) return;
        const q = query(
            collection(db, "tasks"),
            where("assignedTo", "==", user.username)
        );
        const unsub = onSnapshot(q, (snap) => {
            setTasks(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Task)));
        });
        return unsub;
    }, [user?.username]);

    const updateStatus = async (taskId: string, newStatus: string) => {
        setUpdatingId(taskId);
        try {
            await updateDoc(doc(db, "tasks", taskId), { status: newStatus });
        } catch (e) {
            console.error(e);
        } finally {
            setUpdatingId(null);
        }
    };

    const handleLogout = () => {
        logout();
        router.replace("/");
    };

    const getStatusConfig = (status: string) => {
        switch (status) {
            case "doing":
                return {
                    color: AppColors.statusDoing,
                    bg: "rgba(245, 158, 11, 0.15)",
                    emoji: "🟡",
                    label: "IN PROGRESS",
                };
            case "done":
                return {
                    color: AppColors.statusDone,
                    bg: "rgba(16, 185, 129, 0.15)",
                    emoji: "🟢",
                    label: "COMPLETED",
                };
            default:
                return {
                    color: AppColors.statusPending,
                    bg: "rgba(255, 107, 107, 0.15)",
                    emoji: "🔴",
                    label: "TO DO",
                };
        }
    };

    const pendingCount = tasks.filter((t) => t.status === "pending").length;
    const doingCount = tasks.filter((t) => t.status === "doing").length;
    const doneCount = tasks.filter((t) => t.status === "done").length;

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.headerTitle}>My Tasks</Text>
                    <Text style={styles.headerSubtitle}>
                        {user?.dept?.replace(/-/g, " ").toUpperCase()} • {user?.username}
                    </Text>
                </View>
                <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                    <Text style={styles.logoutText}>Logout</Text>
                </TouchableOpacity>
            </View>

            {/* Quick Stats */}
            <View style={styles.statsBar}>
                <View style={[styles.statItem, { backgroundColor: "rgba(255, 107, 107, 0.12)" }]}>
                    <Text style={[styles.statNumber, { color: AppColors.statusPending }]}>
                        {pendingCount}
                    </Text>
                    <Text style={styles.statLabel}>To Do</Text>
                </View>
                <View style={[styles.statItem, { backgroundColor: "rgba(245, 158, 11, 0.12)" }]}>
                    <Text style={[styles.statNumber, { color: AppColors.statusDoing }]}>
                        {doingCount}
                    </Text>
                    <Text style={styles.statLabel}>Doing</Text>
                </View>
                <View style={[styles.statItem, { backgroundColor: "rgba(16, 185, 129, 0.12)" }]}>
                    <Text style={[styles.statNumber, { color: AppColors.statusDone }]}>
                        {doneCount}
                    </Text>
                    <Text style={styles.statLabel}>Done</Text>
                </View>
            </View>

            <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {tasks.length === 0 ? (
                    <View style={styles.emptyCard}>
                        <Text style={styles.emptyIcon}>✨</Text>
                        <Text style={styles.emptyTitle}>No Tasks Yet</Text>
                        <Text style={styles.emptyText}>
                            Your department head will assign tasks to you
                        </Text>
                    </View>
                ) : (
                    tasks.map((task) => {
                        const config = getStatusConfig(task.status);
                        const isUpdating = updatingId === task.id;

                        return (
                            <View key={task.id} style={styles.taskCard}>
                                {/* Status Banner */}
                                <View style={[styles.statusBanner, { backgroundColor: config.bg }]}>
                                    <Text style={styles.statusEmoji}>{config.emoji}</Text>
                                    <Text style={[styles.statusLabel, { color: config.color }]}>
                                        {config.label}
                                    </Text>
                                </View>

                                {/* Task Info */}
                                <View style={styles.taskBody}>
                                    <Text style={styles.taskWork}>{task.work}</Text>

                                    <View style={styles.taskMeta}>
                                        <View style={styles.metaItem}>
                                            <Text style={styles.metaIcon}>⏰</Text>
                                            <Text style={styles.metaText}>{task.time}</Text>
                                        </View>
                                        <View style={styles.metaItem}>
                                            <Text style={styles.metaIcon}>📍</Text>
                                            <Text style={styles.metaText}>{task.location}</Text>
                                        </View>
                                    </View>

                                    {/* Action Buttons */}
                                    <View style={styles.actionRow}>
                                        {task.status === "pending" && (
                                            <TouchableOpacity
                                                style={[styles.actionBtn, styles.startBtn]}
                                                onPress={() => updateStatus(task.id, "doing")}
                                                disabled={isUpdating}
                                                activeOpacity={0.7}
                                            >
                                                {isUpdating ? (
                                                    <ActivityIndicator color="#fff" size="small" />
                                                ) : (
                                                    <>
                                                        <Text style={styles.actionEmoji}>▶️</Text>
                                                        <Text style={styles.actionText}>START</Text>
                                                    </>
                                                )}
                                            </TouchableOpacity>
                                        )}

                                        {task.status === "doing" && (
                                            <>
                                                <TouchableOpacity
                                                    style={[styles.actionBtn, styles.finishBtn]}
                                                    onPress={() => updateStatus(task.id, "done")}
                                                    disabled={isUpdating}
                                                    activeOpacity={0.7}
                                                >
                                                    {isUpdating ? (
                                                        <ActivityIndicator color="#fff" size="small" />
                                                    ) : (
                                                        <>
                                                            <Text style={styles.actionEmoji}>✅</Text>
                                                            <Text style={styles.actionText}>FINISH</Text>
                                                        </>
                                                    )}
                                                </TouchableOpacity>
                                                <TouchableOpacity
                                                    style={[styles.actionBtn, styles.resetBtn]}
                                                    onPress={() => updateStatus(task.id, "pending")}
                                                    disabled={isUpdating}
                                                    activeOpacity={0.7}
                                                >
                                                    <Text style={styles.actionEmoji}>↩️</Text>
                                                    <Text style={[styles.actionText, { color: AppColors.textSecondary }]}>
                                                        RESET
                                                    </Text>
                                                </TouchableOpacity>
                                            </>
                                        )}

                                        {task.status === "done" && (
                                            <View style={styles.doneMessage}>
                                                <Text style={styles.doneEmoji}>🎉</Text>
                                                <Text style={styles.doneText}>Task Completed!</Text>
                                            </View>
                                        )}
                                    </View>
                                </View>
                            </View>
                        );
                    })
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
        color: AppColors.successLight,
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
    statsBar: {
        flexDirection: "row",
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
        gap: Spacing.sm,
        backgroundColor: AppColors.bgCard,
    },
    statItem: {
        flex: 1,
        borderRadius: BorderRadius.sm,
        paddingVertical: Spacing.sm,
        alignItems: "center",
    },
    statNumber: {
        fontSize: 22,
        fontWeight: "800",
    },
    statLabel: {
        fontSize: 11,
        color: AppColors.textSecondary,
        marginTop: 2,
        textTransform: "uppercase",
        letterSpacing: 0.5,
    },
    scroll: {
        flex: 1,
    },
    scrollContent: {
        padding: Spacing.lg,
        paddingBottom: Spacing.xxl,
    },
    emptyCard: {
        backgroundColor: AppColors.bgCard,
        borderRadius: BorderRadius.lg,
        padding: Spacing.xxl,
        alignItems: "center",
        borderWidth: 1,
        borderColor: AppColors.border,
    },
    emptyIcon: {
        fontSize: 48,
        marginBottom: Spacing.md,
    },
    emptyTitle: {
        fontSize: 20,
        fontWeight: "700",
        color: AppColors.textPrimary,
        marginBottom: Spacing.xs,
    },
    emptyText: {
        color: AppColors.textSecondary,
        fontSize: 15,
        textAlign: "center",
    },
    taskCard: {
        backgroundColor: AppColors.bgCard,
        borderRadius: BorderRadius.lg,
        marginBottom: Spacing.md,
        borderWidth: 1,
        borderColor: AppColors.border,
        overflow: "hidden",
    },
    statusBanner: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        gap: Spacing.sm,
    },
    statusEmoji: {
        fontSize: 14,
    },
    statusLabel: {
        fontSize: 12,
        fontWeight: "800",
        letterSpacing: 1,
    },
    taskBody: {
        padding: Spacing.md,
    },
    taskWork: {
        fontSize: 17,
        fontWeight: "700",
        color: AppColors.textPrimary,
        marginBottom: Spacing.md,
        lineHeight: 24,
    },
    taskMeta: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: Spacing.lg,
        marginBottom: Spacing.md,
    },
    metaItem: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
    },
    metaIcon: {
        fontSize: 14,
    },
    metaText: {
        fontSize: 14,
        color: AppColors.textSecondary,
    },
    actionRow: {
        flexDirection: "row",
        gap: Spacing.sm,
        marginTop: Spacing.sm,
    },
    actionBtn: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 14,
        borderRadius: BorderRadius.sm,
        gap: Spacing.sm,
    },
    startBtn: {
        backgroundColor: AppColors.statusDoing,
        shadowColor: AppColors.statusDoing,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    finishBtn: {
        backgroundColor: AppColors.statusDone,
        shadowColor: AppColors.statusDone,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    resetBtn: {
        backgroundColor: AppColors.bgInput,
        borderWidth: 1,
        borderColor: AppColors.border,
    },
    actionEmoji: {
        fontSize: 16,
    },
    actionText: {
        color: AppColors.textPrimary,
        fontWeight: "800",
        fontSize: 14,
        letterSpacing: 0.5,
    },
    doneMessage: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: Spacing.sm,
        paddingVertical: 14,
        backgroundColor: "rgba(16, 185, 129, 0.12)",
        borderRadius: BorderRadius.sm,
    },
    doneEmoji: {
        fontSize: 18,
    },
    doneText: {
        color: AppColors.statusDone,
        fontWeight: "700",
        fontSize: 15,
    },
});
