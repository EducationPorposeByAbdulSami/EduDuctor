import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { Users, Building2, CreditCard, FileText, Shield, TrendingUp, AlertCircle, ArrowLeft } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api } from "@/lib/api";
import { useTemplates } from "@/contexts/TemplateContext";
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from "@/components/ui/chart";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, BarChart, Bar, PieChart, Pie, Cell } from "recharts";

// Mock data
const mockUsers = [
  { id: "u1", name: "Alex Johnson", email: "alex@example.com", role: "student", status: "active", verified: true, joinedDate: "2025-12-01" },
  { id: "u2", name: "TU Munich", email: "uni@example.com", role: "university", status: "active", verified: true, joinedDate: "2025-11-15" },
  { id: "u3", name: "DAAD", email: "scholarship@example.com", role: "scholarship_org", status: "active", verified: true, joinedDate: "2025-11-20" },
  { id: "u4", name: "John Doe", email: "john@example.com", role: "student", status: "suspended", verified: false, joinedDate: "2026-01-05" },
];

const mockInstitutions = [
  { id: "i1", name: "Technical University of Munich", type: "University", status: "approved", programs: 12, joinedDate: "2025-11-15" },
  { id: "i2", name: "DAAD Scholarships", type: "Scholarship Org", status: "approved", programs: 8, joinedDate: "2025-11-20" },
  { id: "i3", name: "Harvard University", type: "University", status: "pending", programs: 0, joinedDate: "2026-01-10" },
];

const mockSubscriptions = [
  { id: "s1", user: "Alex Johnson", plan: "Pro", status: "active", amount: "$99", renewalDate: "2026-02-01" },
  { id: "s2", user: "Sarah Williams", plan: "Pro", status: "active", amount: "$99", renewalDate: "2026-02-15" },
  { id: "s3", user: "Michael Brown", plan: "Pro", status: "expired", amount: "$99", renewalDate: "2025-12-20" },
];

const AdminDashboard = () => {
  const { user } = useAuth();
  const [guides, setGuides] = useState<any[]>([]);
  const [isLoadingGuides, setIsLoadingGuides] = useState(true);
  
  const [guideForm, setGuideForm] = useState({
    country: "",
    visaType: "",
    processingTime: "",
    cost: "",
  });
  const [guideRequirements, setGuideRequirements] = useState<string[]>([]);
  const [guideSteps, setGuideSteps] = useState<string[]>([]);
  const [newRequirement, setNewRequirement] = useState("");
  const [newStep, setNewStep] = useState("");
  const location = useLocation();
  const navigate = useNavigate();
  const { templates, addTemplate, updateTemplate, deleteTemplate } = useTemplates();
  const [templateForm, setTemplateForm] = useState({
    name: "",
    category: "",
    description: "",
  });
  const [editingTemplateId, setEditingTemplateId] = useState<string | null>(null);
  const [templateFile, setTemplateFile] = useState<File | null>(null);
  const [guideSearch, setGuideSearch] = useState("");
  const [templateSearch, setTemplateSearch] = useState("");

  useEffect(() => {
    const fetchGuides = async () => {
      try {
        const res = await api.get("/visas");
        setGuides(res.data.data || []);
      } catch (err) {
        console.error("Failed to load visa guides for admin:", err);
      } finally {
        setIsLoadingGuides(false);
      }
    };
    fetchGuides();
  }, []);

  const totalUsers = mockUsers.length;
  const activeUsers = mockUsers.filter(u => u.status === "active").length;
  const pendingInstitutions = mockInstitutions.filter(i => i.status === "pending").length;
  const activeSubscriptions = mockSubscriptions.filter(s => s.status === "active").length;

  const adminPath = location.pathname.split("/")[2] || "";
  const currentTab =
    adminPath === "institutions"
      ? "institutions"
      : adminPath === "subscriptions"
      ? "subscriptions"
      : adminPath === "blogs"
      ? "blogs"
      : "users";

  const handleTabChange = (value: string) => {
    switch (value) {
      case "institutions":
        navigate("/dashboard/institutions");
        break;
      case "subscriptions":
        navigate("/dashboard/subscriptions");
        break;
      case "blogs":
        navigate("/dashboard/blogs");
        break;
      default:
        navigate("/dashboard/users");
    }
  };

  const handleGuideChange = (field: keyof typeof guideForm, value: string) => {
    setGuideForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleAddGuide = async () => {
    if (!guideForm.country || !guideForm.visaType) return;
    try {
      const dbGuide = {
        country: guideForm.country,
        countryFlag: "🌍", // Static for now
        visaType: guideForm.visaType,
        processingTime: guideForm.processingTime || "TBD",
        cost: guideForm.cost || "TBD",
        requirements: guideRequirements,
        steps: guideSteps,
      };
      
      const res = await api.post("/visas", dbGuide);
      setGuides((prev) => [res.data.data, ...prev]);
      
      setGuideForm({
        country: "",
        visaType: "",
        processingTime: "",
        cost: "",
      });
      setGuideRequirements([]);
      setGuideSteps([]);
      setNewRequirement("");
      setNewStep("");
    } catch (err) {
      console.error("Failed to save new visa guide:", err);
    }
  };

  const addRequirementToList = () => {
    if (!newRequirement.trim()) return;
    setGuideRequirements((prev) => [...prev, newRequirement.trim()]);
    setNewRequirement("");
  };

  const removeRequirementFromList = (index: number) => {
    setGuideRequirements((prev) => prev.filter((_, i) => i !== index));
  };

  const addStepToList = () => {
    if (!newStep.trim()) return;
    setGuideSteps((prev) => [...prev, newStep.trim()]);
    setNewStep("");
  };

  const removeStepFromList = (index: number) => {
    setGuideSteps((prev) => prev.filter((_, i) => i !== index));
  };

  const handleTemplateChange = (field: keyof typeof templateForm, value: string) => {
    setTemplateForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSaveTemplate = () => {
    if (!templateForm.name || !templateForm.category) return;

    let fileUrl: string | undefined;
    let fileName: string | undefined;

    if (templateFile) {
      fileUrl = URL.createObjectURL(templateFile);
      fileName = templateFile.name;
    }

    if (editingTemplateId) {
      updateTemplate(editingTemplateId, {
        name: templateForm.name,
        category: templateForm.category,
        description: templateForm.description,
        fileUrl,
        fileName,
      });
    } else {
      addTemplate({
        name: templateForm.name,
        category: templateForm.category,
        description: templateForm.description,
        fileUrl,
        fileName,
      });
    }

    setTemplateForm({
      name: "",
      category: "",
      description: "",
    });
    setEditingTemplateId(null);
    setTemplateFile(null);
  };

  const handleEditTemplate = (id: string) => {
    const tpl = templates.find((t) => t.id === id);
    if (!tpl) return;
    setTemplateForm({
      name: tpl.name,
      category: tpl.category,
      description: tpl.description,
    });
    setEditingTemplateId(id);
    setTemplateFile(null);
  };

  const handleDeleteTemplate = (id: string) => {
    deleteTemplate(id);
    if (editingTemplateId === id) {
      setEditingTemplateId(null);
      setTemplateForm({
        name: "",
        category: "",
        description: "",
      });
      setTemplateFile(null);
    }
  };

  const filteredGuides = guides.filter((g) => {
    if (!guideSearch) return true;
    const q = guideSearch.toLowerCase();
    return g.country?.toLowerCase().includes(q) || g.visaType?.toLowerCase().includes(q);
  });

  const filteredTemplates = templates.filter((t) => {
    if (!templateSearch) return true;
    const q = templateSearch.toLowerCase();
    return (
      t.name.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q)
    );
  });

  // Analytics data
  const analyticsData = [
    { month: "Nov", users: 1200, active: 860, subs: 220, institutions: 45 },
    { month: "Dec", users: 1380, active: 940, subs: 260, institutions: 52 },
    { month: "Jan", users: 1520, active: 1020, subs: 310, institutions: 58 },
    { month: "Feb", users: 1675, active: 1130, subs: 360, institutions: 64 },
    { month: "Mar", users: 1810, active: 1210, subs: 390, institutions: 68 },
    { month: "Apr", users: 1950, active: 1290, subs: 430, institutions: 72 },
  ];

  const analyticsConfig = {
    users: {
      label: "Total users",
      theme: { light: "hsl(var(--primary))", dark: "hsl(var(--primary))" },
    },
    active: {
      label: "Active users",
      theme: { light: "hsl(var(--accent))", dark: "hsl(var(--accent))" },
    },
    subs: {
      label: "Active subscriptions",
      theme: { light: "hsl(var(--success))", dark: "hsl(var(--success))" },
    },
    institutions: {
      label: "Institutions",
      theme: { light: "hsl(var(--warning))", dark: "hsl(var(--warning))" },
    },
  };

  const userRoleDistribution = [
    { name: "Students", value: 1450, color: "hsl(var(--primary))" },
    { name: "Universities", value: 72, color: "hsl(var(--accent))" },
    { name: "Scholarship Orgs", value: 28, color: "hsl(var(--success))" },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Welcome Banner */}
        <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-accent/5">
          <CardContent className="p-6">
            <h2 className="font-display text-xl font-bold text-foreground">
              Admin Dashboard 👋
            </h2>
            <p className="text-sm text-muted-foreground">
              Manage users, institutions, subscriptions, and platform content
            </p>
          </CardContent>
        </Card>

        {/* Statistics */}
        <div className="grid gap-4 sm:grid-cols-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <Users className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{totalUsers}</p>
                  <p className="text-xs text-muted-foreground">Total Users</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10">
                  <Shield className="h-5 w-5 text-success" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{activeUsers}</p>
                  <p className="text-xs text-muted-foreground">Active Users</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-warning/10">
                  <Building2 className="h-5 w-5 text-warning" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{pendingInstitutions}</p>
                  <p className="text-xs text-muted-foreground">Pending Approval</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10">
                  <CreditCard className="h-5 w-5 text-accent" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{activeSubscriptions}</p>
                  <p className="text-xs text-muted-foreground">Active Subscriptions</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Analytics Section */}
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base">Platform Analytics</CardTitle>
                <p className="text-xs text-muted-foreground">User and subscription trends (last 6 months)</p>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <TrendingUp className="h-4 w-4 text-primary" />
                Live data
              </div>
            </CardHeader>
            <CardContent>
              <ChartContainer config={analyticsConfig} className="h-64 w-full">
                <LineChart data={analyticsData} margin={{ left: 12, right: 12, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line
                    type="monotone"
                    dataKey="users"
                    stroke="var(--color-users)"
                    strokeWidth={2}
                    dot={false}
                    name="Total users"
                  />
                  <Line
                    type="monotone"
                    dataKey="active"
                    stroke="var(--color-active)"
                    strokeWidth={2}
                    dot={false}
                    name="Active users"
                  />
                  <Line
                    type="monotone"
                    dataKey="subs"
                    stroke="var(--color-subs)"
                    strokeWidth={2}
                    dot={false}
                    name="Active subscriptions"
                  />
                  <ChartLegend content={<ChartLegendContent />} />
                </LineChart>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">User Distribution</CardTitle>
              <p className="text-xs text-muted-foreground">Breakdown by user role</p>
            </CardHeader>
            <CardContent>
              <ChartContainer config={analyticsConfig} className="h-64 w-full">
                <PieChart>
                  <Pie
                    data={userRoleDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {userRoleDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent />} />
                </PieChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>

        {/* Management Tabs */}
        <Tabs value={currentTab} onValueChange={handleTabChange} className="space-y-4">
          <TabsList>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="institutions">Institutions</TabsTrigger>
            <TabsTrigger value="subscriptions">Subscriptions</TabsTrigger>
            <TabsTrigger value="blogs">Visa & Doc Guide</TabsTrigger>
          </TabsList>

          <TabsContent value="users" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>User Management</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Verified</TableHead>
                      <TableHead>Joined</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockUsers.map((u) => (
                      <TableRow key={u.id}>
                        <TableCell className="font-medium">{u.name}</TableCell>
                        <TableCell>{u.email}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">{u.role}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={u.status === "active" ? "default" : "destructive"}>
                            {u.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {u.verified ? (
                            <Badge variant="default">Verified</Badge>
                          ) : (
                            <Badge variant="secondary">Pending</Badge>
                          )}
                        </TableCell>
                        <TableCell>{u.joinedDate}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button variant="ghost" size="sm">View</Button>
                            {u.status === "active" ? (
                              <Button variant="ghost" size="sm" className="text-destructive">
                                Suspend
                              </Button>
                            ) : (
                              <Button variant="ghost" size="sm" className="text-success">
                                Activate
                              </Button>
                            )}
                            <Button variant="ghost" size="sm" className="text-destructive">
                              Delete
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="institutions" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Institution Management</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Programs</TableHead>
                      <TableHead>Joined</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockInstitutions.map((inst) => (
                      <TableRow key={inst.id}>
                        <TableCell className="font-medium">{inst.name}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">{inst.type}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={inst.status === "approved" ? "default" : "secondary"}>
                            {inst.status}
                          </Badge>
                        </TableCell>
                        <TableCell>{inst.programs}</TableCell>
                        <TableCell>{inst.joinedDate}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button variant="ghost" size="sm">View</Button>
                            {inst.status === "pending" && (
                              <Button variant="ghost" size="sm" className="text-success">
                                Approve
                              </Button>
                            )}
                            <Button variant="ghost" size="sm" className="text-destructive">
                              Reject
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="subscriptions" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Subscription Management</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Plan</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Renewal Date</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockSubscriptions.map((sub) => (
                      <TableRow key={sub.id}>
                        <TableCell className="font-medium">{sub.user}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">{sub.plan}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={sub.status === "active" ? "default" : "destructive"}>
                            {sub.status}
                          </Badge>
                        </TableCell>
                        <TableCell>{sub.amount}</TableCell>
                        <TableCell>{sub.renewalDate}</TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm">View Details</Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="blogs" className="space-y-4">
            {/* Admin Visa & Doc Guide management */}
            <Card>
              <CardHeader className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                <div>
                  <CardTitle>Visa & Doc Guide Management</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Create and curate country-specific visa guidance and document templates that students see in the Visa & Doc Guide.
                  </p>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* This will be enhanced with full CRUD in the backend. For now it's a responsive overview + local admin form. */}
                <div className="grid gap-6 lg:grid-cols-2">
                  {/* Create / edit guidance */}
                  <div className="space-y-4 rounded-lg border bg-muted/40 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium">Add new country guide</p>
                      <Button
                        size="sm"
                        className="bg-accent text-accent-foreground hover:bg-accent/90 font-semibold"
                        onClick={handleAddGuide}
                      >
                        <FileText className="mr-2 h-4 w-4" /> Save Guide
                      </Button>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="space-y-1">
                        <p className="text-xs font-medium text-muted-foreground">Country</p>
                        <input
                          className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-primary/40"
                          placeholder="e.g. Germany"
                          value={guideForm.country}
                          onChange={(e) => handleGuideChange("country", e.target.value)}
                        />
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs font-medium text-muted-foreground">Visa Type</p>
                        <input
                          className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-primary/40"
                          placeholder="e.g. Student Visa (National)"
                          value={guideForm.visaType}
                          onChange={(e) => handleGuideChange("visaType", e.target.value)}
                        />
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs font-medium text-muted-foreground">Processing Time</p>
                        <input
                          className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-primary/40"
                          placeholder="e.g. 6–12 weeks"
                          value={guideForm.processingTime}
                          onChange={(e) => handleGuideChange("processingTime", e.target.value)}
                        />
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs font-medium text-muted-foreground">Approx. Cost</p>
                        <input
                          className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-primary/40"
                          placeholder="e.g. €75"
                          value={guideForm.cost}
                          onChange={(e) => handleGuideChange("cost", e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="space-y-2">
                        <p className="text-xs font-medium text-muted-foreground">Requirements</p>
                        <div className="flex gap-2">
                          <input
                            className="flex-1 rounded-md border bg-background px-3 py-2 text-xs outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-primary/40"
                            placeholder="e.g. Valid passport (6+ months)"
                            value={newRequirement}
                            onChange={(e) => setNewRequirement(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                addRequirementToList();
                              }
                            }}
                          />
                          <Button size="sm" className="text-xs" onClick={addRequirementToList}>
                            Add
                          </Button>
                        </div>
                        <div className="space-y-1 max-h-28 overflow-auto pr-1">
                          {guideRequirements.map((req, index) => (
                            <div
                              key={`${req}-${index}`}
                              className="flex items-center justify-between gap-2 rounded-md bg-background px-2 py-1 text-[11px]"
                            >
                              <span className="line-clamp-2">{req}</span>
                              <button
                                type="button"
                                className="text-[10px] text-destructive hover:underline"
                                onClick={() => removeRequirementFromList(index)}
                              >
                                Remove
                              </button>
                            </div>
                          ))}
                          {guideRequirements.length === 0 && (
                            <p className="text-[11px] text-muted-foreground">
                              Add each requirement and it will appear in the country guide accordion for students.
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <p className="text-xs font-medium text-muted-foreground">Step-by-step process</p>
                        <div className="flex gap-2">
                          <input
                            className="flex-1 rounded-md border bg-background px-3 py-2 text-xs outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-primary/40"
                            placeholder="e.g. Receive university admission letter"
                            value={newStep}
                            onChange={(e) => setNewStep(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                addStepToList();
                              }
                            }}
                          />
                          <Button size="sm" className="text-xs" onClick={addStepToList}>
                            Add
                          </Button>
                        </div>
                        <div className="space-y-1 max-h-28 overflow-auto pr-1">
                          {guideSteps.map((step, index) => (
                            <div
                              key={`${step}-${index}`}
                              className="flex items-center justify-between gap-2 rounded-md bg-background px-2 py-1 text-[11px]"
                            >
                              <span className="line-clamp-2">
                                {index + 1}. {step}
                              </span>
                              <button
                                type="button"
                                className="text-[10px] text-destructive hover:underline"
                                onClick={() => removeStepFromList(index)}
                              >
                                Remove
                              </button>
                            </div>
                          ))}
                          {guideSteps.length === 0 && (
                            <p className="text-[11px] text-muted-foreground">
                              Add each step in order; students will see these as a numbered process.
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Detailed requirements and steps can be managed later. Students will immediately see the new country in the
                      Visa & Doc Guide (once wired to the backend).
                    </p>
                  </div>

                  {/* Current country guides (mirrors Current templates layout) */}
                  <div className="space-y-3 rounded-lg border bg-card/80 p-4 text-sm">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div className="space-y-1">
                        <p className="text-sm font-medium">Current country guides ({filteredGuides.length})</p>
                        <Link
                          to="/dashboard/visa-hub"
                          className="text-xs font-medium text-primary hover:underline"
                        >
                          Preview in Visa &amp; Doc Guide
                        </Link>
                      </div>
                      <div className="w-full sm:w-40">
                        <Input
                          placeholder="Search guides..."
                          value={guideSearch}
                          onChange={(e) => setGuideSearch(e.target.value)}
                          className="h-8 text-xs"
                        />
                      </div>
                    </div>
                    <div className="space-y-2 max-h-72 overflow-auto pr-1">
                      {isLoadingGuides && <p className="text-sm text-muted-foreground p-2">Loading guides...</p>}
                      {!isLoadingGuides && filteredGuides.map((guide) => (
                        <div
                          key={guide._id || guide.id}
                          className="flex items-start justify-between gap-3 rounded-md border bg-background px-3 py-2"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-lg">{guide.countryFlag}</span>
                              <div>
                                <p className="text-xs font-semibold truncate">{guide.country}</p>
                                <p className="text-[11px] text-muted-foreground truncate">{guide.visaType}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                              <span>Processing: <span className="font-medium text-foreground">{guide.processingTime}</span></span>
                              <span>Cost: <span className="font-medium text-foreground">{guide.cost}</span></span>
                            </div>
                            <span className="text-[11px] text-muted-foreground">
                              {guide.requirements.length} requirements • {guide.steps.length} steps
                            </span>
                          </div>
                          <Link
                            to="/dashboard/visa-hub"
                            className="text-[11px] font-medium text-primary hover:underline"
                          >
                            View
                          </Link>
                        </div>
                      ))}
                      {filteredGuides.length === 0 && (
                        <p className="text-xs text-muted-foreground">
                          No guides match this search.
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Template Management */}
                <div className="space-y-4 pt-2 border-t">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium">Template Management</p>
                    <span className="text-xs text-muted-foreground">
                      These templates appear in the student Visa &amp; Doc Guide downloads.
                    </span>
                  </div>
                  <div className="grid gap-6 lg:grid-cols-2">
                    {/* Template form */}
                    <div className="space-y-3 rounded-lg border bg-muted/40 p-4">
                      <p className="text-xs font-medium text-muted-foreground">
                        {editingTemplateId ? "Edit template" : "Add new template"}
                      </p>
                      <div className="space-y-2">
                        <div className="space-y-1">
                          <p className="text-xs font-medium text-muted-foreground">Template name</p>
                          <input
                            className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-primary/40"
                            placeholder="e.g. Motivation Letter Template"
                            value={templateForm.name}
                            onChange={(e) => handleTemplateChange("name", e.target.value)}
                          />
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs font-medium text-muted-foreground">Category</p>
                          <input
                            className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-primary/40"
                            placeholder="e.g. Application, Visa"
                            value={templateForm.category}
                            onChange={(e) => handleTemplateChange("category", e.target.value)}
                          />
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs font-medium text-muted-foreground">Short description</p>
                          <textarea
                            className="min-h-[70px] w-full rounded-md border bg-background px-3 py-2 text-sm outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-primary/40"
                            placeholder="What is this template for?"
                            value={templateForm.description}
                            onChange={(e) => handleTemplateChange("description", e.target.value)}
                          />
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs font-medium text-muted-foreground">Add Template File</p>
                          <input
                            type="file"
                            className="w-full text-xs file:mr-3 file:rounded-md file:border-0 file:bg-primary/10 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-primary hover:file:bg-primary/20"
                            onChange={(e) => {
                              const file = e.target.files?.[0] || null;
                              setTemplateFile(file);
                            }}
                          />
                          <p className="text-[11px] text-muted-foreground">
                            Upload the actual DOC/PDF students will download. Changes are kept for this session.
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 pt-1">
                        <Button size="sm" className="bg-accent text-accent-foreground hover:bg-accent/90 font-semibold" onClick={handleSaveTemplate}>
                          {editingTemplateId ? "Update Template" : "Save Template"}
                        </Button>
                        {editingTemplateId && (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-xs text-muted-foreground"
                            onClick={() => {
                              setEditingTemplateId(null);
                              setTemplateForm({ name: "", category: "", description: "" });
                            }}
                          >
                            Cancel
                          </Button>
                        )}
                      </div>
                    </div>

                    {/* Template list */}
                    <div className="space-y-2 rounded-lg border bg-card/80 p-4 text-sm">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1">
                          <p className="font-medium">Current templates ({filteredTemplates.length})</p>
                          <Link
                            to="/dashboard/visa-hub"
                            className="text-xs font-medium text-primary hover:underline"
                          >
                            Preview in Visa &amp; Doc Guide
                          </Link>
                        </div>
                        <div className="w-full sm:w-56">
                          <Input
                            placeholder="Search templates..."
                            value={templateSearch}
                            onChange={(e) => setTemplateSearch(e.target.value)}
                            className="h-8 text-xs"
                          />
                        </div>
                      </div>
                      <div className="space-y-2 max-h-72 overflow-auto pr-1">
                        {filteredTemplates.map((tpl) => (
                          <div
                            key={tpl.id}
                            className="flex items-start justify-between gap-3 rounded-md border bg-background px-3 py-2"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <Badge variant="secondary" className="text-[10px]">
                                  {tpl.category}
                                </Badge>
                                <span className="text-[11px] text-muted-foreground">
                                  {tpl.downloadCount.toLocaleString()} downloads
                                </span>
                              </div>
                              <p className="text-xs font-semibold">{tpl.name}</p>
                              <p className="text-[11px] text-muted-foreground line-clamp-2">
                                {tpl.description}
                              </p>
                            </div>
                            <div className="flex flex-col items-end gap-1">
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-6 px-2 text-[11px]"
                                onClick={() => handleEditTemplate(tpl.id)}
                              >
                                Edit
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 px-2 text-[11px] text-destructive"
                                onClick={() => handleDeleteTemplate(tpl.id)}
                              >
                                Delete
                              </Button>
                            </div>
                          </div>
                        ))}
                        {templates.length === 0 && (
                          <p className="text-xs text-muted-foreground">
                            No templates yet. Add your first template on the left.
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;

