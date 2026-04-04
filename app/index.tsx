import { AppColors, BorderRadius, Spacing } from "@/constants/theme";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

export default function LoginScreen() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const { login, loading, error } = useAuth();
    const router = useRouter();

    const handleLogin = async () => {
        if (!username.trim() || !password.trim()) return;
        const success = await login(username, password);
        if (success) {
            // Navigate based on role — the auth context will have the user now
            // We need to re-read from context after login
        }
    };

    const { user } = useAuth();

    // If already logged in, redirect
    React.useEffect(() => {
        if (user) {
            if (user.role === "admin") router.replace("/admin");
            else if (user.role === "head") router.replace("/head");
            else if (user.role === "volunteer") router.replace("/volunteer");
        }
    }, [user]);

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
            >
                {/* Logo / Header */}
                <View style={styles.header}>
                    <View style={styles.logoContainer}>
                        <Text style={styles.logoIcon}>⚡</Text>
                    </View>
                    <Text style={styles.title}>EventApp</Text>
                    <Text style={styles.subtitle}>Manage your event like a pro</Text>
                </View>

                {/* Form */}
                <View style={styles.formCard}>
                    <Text style={styles.formTitle}>Sign In</Text>

                    {error && (
                        <View style={styles.errorBox}>
                            <Text style={styles.errorText}>⚠️ {error}</Text>
                        </View>
                    )}

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Username</Text>
                        <TextInput
                            style={styles.input}
                            value={username}
                            onChangeText={setUsername}
                            placeholder="Enter your username"
                            placeholderTextColor={AppColors.textMuted}
                            autoCapitalize="none"
                            autoCorrect={false}
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Password</Text>
                        <TextInput
                            style={styles.input}
                            value={password}
                            onChangeText={setPassword}
                            placeholder="Enter your password"
                            placeholderTextColor={AppColors.textMuted}
                            secureTextEntry
                        />
                    </View>

                    <TouchableOpacity
                        style={[styles.loginButton, loading && styles.loginButtonDisabled]}
                        onPress={handleLogin}
                        disabled={loading}
                        activeOpacity={0.8}
                    >
                        {loading ? (
                            <ActivityIndicator color={AppColors.textPrimary} />
                        ) : (
                            <Text style={styles.loginButtonText}>Sign In</Text>
                        )}
                    </TouchableOpacity>
                </View>

                <Text style={styles.footerText}>
                    Ask your Department Head for login credentials
                </Text>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: AppColors.bgDark,
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: "center",
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.xxl,
    },
    header: {
        alignItems: "center",
        marginBottom: Spacing.xl,
    },
    logoContainer: {
        width: 80,
        height: 80,
        borderRadius: BorderRadius.xl,
        backgroundColor: AppColors.primary,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: Spacing.md,
        shadowColor: AppColors.primary,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.4,
        shadowRadius: 16,
        elevation: 12,
    },
    logoIcon: {
        fontSize: 36,
    },
    title: {
        fontSize: 32,
        fontWeight: "800",
        color: AppColors.textPrimary,
        letterSpacing: -0.5,
    },
    subtitle: {
        fontSize: 16,
        color: AppColors.textSecondary,
        marginTop: Spacing.xs,
    },
    formCard: {
        backgroundColor: AppColors.bgCard,
        borderRadius: BorderRadius.lg,
        padding: Spacing.lg,
        borderWidth: 1,
        borderColor: AppColors.border,
    },
    formTitle: {
        fontSize: 20,
        fontWeight: "700",
        color: AppColors.textPrimary,
        marginBottom: Spacing.lg,
    },
    errorBox: {
        backgroundColor: "rgba(239, 68, 68, 0.15)",
        borderRadius: BorderRadius.sm,
        padding: Spacing.md,
        marginBottom: Spacing.md,
        borderWidth: 1,
        borderColor: "rgba(239, 68, 68, 0.3)",
    },
    errorText: {
        color: AppColors.danger,
        fontSize: 14,
    },
    inputGroup: {
        marginBottom: Spacing.md,
    },
    label: {
        fontSize: 14,
        fontWeight: "600",
        color: AppColors.textSecondary,
        marginBottom: Spacing.sm,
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
    loginButton: {
        backgroundColor: AppColors.primary,
        borderRadius: BorderRadius.sm,
        paddingVertical: 16,
        alignItems: "center",
        marginTop: Spacing.sm,
        shadowColor: AppColors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    loginButtonDisabled: {
        opacity: 0.6,
    },
    loginButtonText: {
        color: AppColors.textPrimary,
        fontSize: 16,
        fontWeight: "700",
    },
    footerText: {
        color: AppColors.textMuted,
        fontSize: 13,
        textAlign: "center",
        marginTop: Spacing.lg,
    },
});
