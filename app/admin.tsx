import { AppColors, BorderRadius, Spacing } from "@/constants/theme";
import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/lib/firebase";
import { useRouter } from "expo-router";
import {
    collection,
    doc,
    onSnapshot,
    setDoc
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

interface Department {
    name: string;
    headUsername: string;
}

interface TaskStats {
    dept: string;
    total: number;
    pending: number;
    doing: number;
    done: number;
}

export default function AdminScreen() {
    const { user, logout } = useAuth();
    const router = useRouter();

    // Form state
    const [deptName, setDeptName] = useState("");
    const [headUsername, setHeadUsername] = useState("");
    const [headPassword, setHeadPassword] = useState("");
    const [creating, setCreating] = useState(false);

    // Data
    const [departments, setDepartments] = useState<Department[]>([]);
    const [taskStats, setTaskStats] = useState<TaskStats[]>([]);

    // Guard
    useEffect(() => {
        if (!user || user.role !== "admin") {
            router.replace("/");
        }
    }, [user]);

    // Listen to departments
    useEffect(() => {
        const unsub = onSnapshot(collection(db, "departments"), (snap) => {
            const depts: Department[] = snap.docs.map((d) => d.data() as Department);
            setDepartments(depts);
        });
        return unsub;
    }, []);

    // Listen to tasks for stats
    useEffect(() => {
        const unsub = onSnapshot(collection(db, "tasks"), (snap) => {
            const tasks = snap.docs.map((d) => d.data());
            const statsMap: Record<string, TaskStats> = {};
            tasks.forEach((t) => {
                if (!statsMap[t.dept]) {
                    statsMap[t.dept] = { dept: t.dept, total: 0, pending: 0, doing: 0, done: 0 };
                }
                statsMap[t.dept].total++;
                if (t.status === "doing") statsMap[t.dept].doing++;
                else if (t.status === "done") statsMap[t.dept].done++;
                else statsMap[t.dept].pending++;
            });
            setTaskStats(Object.values(statsMap));
        });
        return unsub;
    }, []);

    const showAlert = (title: string, msg: string) => {
        if (Platform.OS === "web") {
            window.alert(`${title}: ${msg}`);
        } else {
            Alert.alert(title, msg);
        }
    };

    const handleCreateDepartment = async () => {
        if (!deptName.trim() || !headUsername.trim() || !headPassword.trim()) {
            showAlert("Missing Fields", "Please fill all fields");
            return;
        }
        setCreating(true);
        try {
            const deptId = deptName.trim().toLowerCase().replace(/\s+/g, "-");
            const headId = headUsername.trim().toLowerCase();

            // Create department doc
            await setDoc(doc(db, "departments", deptId), {
                name: deptName.trim(),
                headUsername: headId,
            });

            // Create head user
            await setDoc(doc(db, "users", headId), {
                password: headPassword.trim(),
                role: "head",
                dept: deptId,
            });

            setDeptName("");
            setHeadUsername("");
            setHeadPassword("");
            showAlert("Success", `Department "${deptName.trim()}" created with head "${headId}"`);
        } catch (e: any) {
            showAlert("Error", e.message);
        } finally {
            setCreating(false);
        }
    };

    const handleLogout = () => {
        logout();
        router.replace("/");
    };

    const getStatForDept = (deptId: string) => {
        return taskStats.find((s) => s.dept === deptId);
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.headerTitle}>Admin Panel</Text>
                    <Text style={styles.headerSubtitle}>Welcome, {user?.username}</Text>
                </View>
                <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                    <Text style={styles.logoutText}>Logout</Text>
                </TouchableOpacity>
            </View>

            <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Create Department Form */}
                <View style={styles.card}>
                    <View style={styles.cardHeader}>
                        <Text style={styles.cardIcon}>🏢</Text>
                        <Text style={styles.cardTitle}>Create Department</Text>
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Department Name</Text>
                        <TextInput
                            style={styles.input}
                            value={deptName}
                            onChangeText={setDeptName}
                            placeholder="e.g. Security, Logistics"
                            placeholderTextColor={AppColors.textMuted}
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Head Username</Text>
                        <TextInput
                            style={styles.input}
                            value={headUsername}
                            onChangeText={setHeadUsername}
                            placeholder="e.g. john"
                            placeholderTextColor={AppColors.textMuted}
                            autoCapitalize="none"
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Head Password</Text>
                        <TextInput
                            style={styles.input}
                            value={headPassword}
                            onChangeText={setHeadPassword}
                            placeholder="Set a password"
                            placeholderTextColor={AppColors.textMuted}
                        />
                    </View>

                    <TouchableOpacity
                        style={[styles.createButton, creating && styles.buttonDisabled]}
                        onPress={handleCreateDepartment}
                        disabled={creating}
                    >
                        {creating ? (
                            <ActivityIndicator color={AppColors.textPrimary} />
                        ) : (
                            <Text style={styles.buttonText}>+ Create Department</Text>
                        )}
                    </TouchableOpacity>
                </View>

                {/* Department Overview */}
                <Text style={styles.sectionTitle}>📊 Departments Overview</Text>

                {departments.length === 0 ? (
                    <View style={styles.emptyCard}>
                        <Text style={styles.emptyIcon}>📋</Text>
                        <Text style={styles.emptyText}>No departments created yet</Text>
                    </View>
                ) : (
                    departments.map((dept) => {
                        const deptId = dept.name.toLowerCase().replace(/\s+/g, "-");
                        const stats = getStatForDept(deptId);
                        return (
                            <View key={deptId} style={styles.deptCard}>
                                <View style={styles.deptHeader}>
                                    <Text style={styles.deptName}>{dept.name}</Text>
                                    <Text style={styles.deptHead}>👤 {dept.headUsername}</Text>
                                </View>

                                {stats ? (
                                    <View style={styles.statsRow}>
                                        <View style={[styles.statBadge, { backgroundColor: "rgba(255, 107, 107, 0.15)" }]}>
                                            <Text style={[styles.statNumber, { color: AppColors.statusPending }]}>
                                                {stats.pending}
                                            </Text>
                                            <Text style={styles.statLabel}>To Do</Text>
                                        </View>
                                        <View style={[styles.statBadge, { backgroundColor: "rgba(245, 158, 11, 0.15)" }]}>
                                            <Text style={[styles.statNumber, { color: AppColors.statusDoing }]}>
                                                {stats.doing}
                                            </Text>
                                            <Text style={styles.statLabel}>Doing</Text>
                                        </View>
                                        <View style={[styles.statBadge, { backgroundColor: "rgba(16, 185, 129, 0.15)" }]}>
                                            <Text style={[styles.statNumber, { color: AppColors.statusDone }]}>
                                                {stats.done}
                                            </Text>
                                            <Text style={styles.statLabel}>Done</Text>
                                        </View>
                                    </View>
                                ) : (
                                    <Text style={styles.noTasksText}>No tasks assigned yet</Text>
                                )}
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
        fontSize: 14,
        color: AppColors.textSecondary,
        marginTop: 2,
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
    createButton: {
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
        marginTop: Spacing.sm,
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
    deptCard: {
        backgroundColor: AppColors.bgCard,
        borderRadius: BorderRadius.md,
        padding: Spacing.md,
        marginBottom: Spacing.sm,
        borderWidth: 1,
        borderColor: AppColors.border,
    },
    deptHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: Spacing.sm,
    },
    deptName: {
        fontSize: 16,
        fontWeight: "700",
        color: AppColors.textPrimary,
    },
    deptHead: {
        fontSize: 13,
        color: AppColors.textSecondary,
    },
    statsRow: {
        flexDirection: "row",
        gap: Spacing.sm,
    },
    statBadge: {
        flex: 1,
        borderRadius: BorderRadius.sm,
        paddingVertical: Spacing.sm,
        alignItems: "center",
    },
    statNumber: {
        fontSize: 20,
        fontWeight: "800",
    },
    statLabel: {
        fontSize: 11,
        color: AppColors.textSecondary,
        marginTop: 2,
        textTransform: "uppercase",
        letterSpacing: 0.5,
    },
    noTasksText: {
        color: AppColors.textMuted,
        fontSize: 13,
        fontStyle: "italic",
    },
});
