"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Loader2, Users, Shield, DollarSign, Trash2, Plus } from "lucide-react";
import {
  grantFreeAccessToUser,
  revokeFreeAccessFromUser,
  getAdminGrantedAccessUsers,
  getAdminDashboardStats,
} from "@/actions/admin";

export default function AdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState(null);
  const [grantedUsers, setGrantedUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showGrantDialog, setShowGrantDialog] = useState(false);
  const [grantEmail, setGrantEmail] = useState("");
  const [grantReason, setGrantReason] = useState("");
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const [statsData, usersData] = await Promise.all([
        getAdminDashboardStats(),
        getAdminGrantedAccessUsers(),
      ]);
      setStats(statsData);
      setGrantedUsers(usersData);
    } catch (error) {
      console.error("Failed to load dashboard:", error);
      toast.error("Failed to load admin dashboard. You may not be an admin.");
      router.push("/dashboard");
    } finally {
      setLoading(false);
    }
  };

  const handleGrantAccess = async () => {
    if (!grantEmail.trim()) {
      toast.error("Please enter user email");
      return;
    }

    setProcessing(true);
    try {
      // Find user by email first (in real app, you'd search by email)
      // For now, we'll use an API endpoint
      const response = await fetch("/api/admin/grant-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: grantEmail,
          reason: grantReason || "Manual admin grant",
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error);
      }

      toast.success(`Free access granted to ${grantEmail}`);
      setGrantEmail("");
      setGrantReason("");
      setShowGrantDialog(false);
      await loadDashboard();
    } catch (error) {
      console.error("Grant access error:", error);
      toast.error(`Error: ${error.message}`);
    } finally {
      setProcessing(false);
    }
  };

  const handleRevokeAccess = async (userId, email) => {
    if (!confirm(`Revoke free access from ${email}?`)) return;

    try {
      const response = await fetch("/api/admin/revoke-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error);
      }

      toast.success(`Access revoked from ${email}`);
      await loadDashboard();
    } catch (error) {
      console.error("Revoke access error:", error);
      toast.error(`Error: ${error.message}`);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin" />
          <p>Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Shield className="w-8 h-8 text-blue-400" />
            <h1 className="text-4xl font-bold text-white">Admin Dashboard</h1>
          </div>
          <p className="text-gray-400">Manage user access and view system statistics</p>
        </div>

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-300">Total Users</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-white">{stats.totalUsers}</div>
              </CardContent>
            </Card>

            <Card className="bg-slate-800 border-slate-700">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-300">Premium Users</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-400">{stats.premiumUsers}</div>
              </CardContent>
            </Card>

            <Card className="bg-slate-800 border-slate-700">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-300">Admin Granted Access</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-400">{stats.adminGrantedUsers}</div>
              </CardContent>
            </Card>

            <Card className="bg-slate-800 border-slate-700">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-300">Total Admins</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-purple-400">{stats.totalAdmins}</div>
              </CardContent>
            </Card>

            <Card className="bg-slate-800 border-slate-700">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-300">Total Payments</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-yellow-400">{stats.totalPayments}</div>
              </CardContent>
            </Card>

            <Card className="bg-slate-800 border-slate-700">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-300 flex items-center gap-2">
                  <DollarSign className="w-4 h-4" /> Total Revenue
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-500">
                  ${stats.totalRevenue._sum.amount?.toFixed(2) || "0.00"}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Actions and Users List */}
        <Tabs defaultValue="granted" className="w-full">
          <TabsList className="bg-slate-800 border-slate-700">
            <TabsTrigger value="granted">Granted Access ({grantedUsers.length})</TabsTrigger>
            <TabsTrigger value="grant">Grant New Access</TabsTrigger>
          </TabsList>

          {/* Granted Users Tab */}
          <TabsContent value="granted" className="space-y-4">
            {grantedUsers.length === 0 ? (
              <Card className="bg-slate-800 border-slate-700">
                <CardContent className="pt-6 text-center text-gray-400">
                  No users have been granted free access yet
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {grantedUsers.map((user) => (
                  <Card key={user.id} className="bg-slate-800 border-slate-700">
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Users className="w-4 h-4 text-blue-400" />
                            <h3 className="font-semibold text-white">{user.name || "User"}</h3>
                          </div>
                          <p className="text-sm text-gray-400 mb-3">{user.email}</p>
                          <div className="grid grid-cols-3 gap-4 text-xs">
                            <div>
                              <span className="text-gray-500">Attempts Used:</span>
                              <p className="text-white font-semibold">{user.freeAttempts}</p>
                            </div>
                            <div>
                              <span className="text-gray-500">Granted By:</span>
                              <p className="text-white font-semibold truncate">Admin</p>
                            </div>
                            <div>
                              <span className="text-gray-500">Granted On:</span>
                              <p className="text-white font-semibold">
                                {new Date(user.adminGrantedAt).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                        </div>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleRevokeAccess(user.id, user.email)}
                          className="ml-4"
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Revoke
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Grant Access Tab */}
          <TabsContent value="grant">
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="w-5 h-5" />
                  Grant Free Access
                </CardTitle>
                <CardDescription>
                  Give unlimited interview access to a user without requiring payment
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">User Email</label>
                  <Input
                    placeholder="user@example.com"
                    value={grantEmail}
                    onChange={(e) => setGrantEmail(e.target.value)}
                    className="bg-slate-700 border-slate-600 text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Reason (Optional)</label>
                  <Input
                    placeholder="e.g., Special promotion, Team member..."
                    value={grantReason}
                    onChange={(e) => setGrantReason(e.target.value)}
                    className="bg-slate-700 border-slate-600 text-white"
                  />
                </div>

                <Button
                  onClick={handleGrantAccess}
                  disabled={processing || !grantEmail.trim()}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  {processing && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  {processing ? "Processing..." : "Grant Access"}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
