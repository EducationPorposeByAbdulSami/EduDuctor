import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Bell, BookOpen, User, Star, CreditCard, MessageSquare, FileText, CheckCircle2, Heart, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { getPrograms, getScholarships } from "@/lib/dataService";
import DashboardLayout from "@/components/dashboard/DashboardLayout";

const StudentDashboard = () => {
  const { user, removeFromShortlist } = useAuth();
  const [allPrograms, setAllPrograms] = useState<any[]>([]);
  const [allScholarships, setAllScholarships] = useState<any[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const pRes = await getPrograms();
        const sRes = await getScholarships();
        setAllPrograms(pRes.data || []);
        setAllScholarships(sRes.data || []);
      } catch (error) {
        console.error("Dashboard fetch error:", error);
      } finally {
        setIsLoadingData(false);
      }
    };
    fetchData();
  }, []);

  const isPro = user?.studentTier === "pro" && user?.subscriptionStatus === "active";
  const isRegistered = user?.studentTier === "registered" || user?.studentTier === "pro";

  const profileSectionsTotal = 4; // personal, academic, preferences, documents
  const personalComplete = !!(user?.name && user?.nationality && user?.dateOfBirth && user?.phone);
  const academicComplete = !!(user?.academicInfo && user.academicInfo.length > 0);
  const preferencesComplete = !!(
    user?.preferences &&
    ((user.preferences.countries && user.preferences.countries.length > 0) ||
      (user.preferences.subjects && user.preferences.subjects.length > 0) ||
      (user.preferences.degreeLevels && user.preferences.degreeLevels.length > 0))
  );
  const documentsComplete = !!(user?.documents && user.documents.length > 0);

  const completedSections =
    (personalComplete ? 1 : 0) +
    (academicComplete ? 1 : 0) +
    (preferencesComplete ? 1 : 0) +
    (documentsComplete ? 1 : 0);

  const profileCompletion = Math.round((completedSections / profileSectionsTotal) * 100);

  // Get shortlisted items
  const shortlistItems = user?.shortlist || [];
  const shortlistedPrograms = shortlistItems
    .filter((item) => item.itemType === "program" || item.type === "program")
    .map((item) => {
      const idStr = typeof item.itemId === "object" ? item.itemId?._id : (item.itemId || item.id);
      return allPrograms.find((p) => (p._id || p.id) === idStr);
    })
    .filter(Boolean);
  
  const shortlistedScholarships = shortlistItems
    .filter((item) => item.itemType === "scholarship" || item.type === "scholarship")
    .map((item) => {
      const idStr = typeof item.itemId === "object" ? item.itemId?._id : (item.itemId || item.id);
      return allScholarships.find((s) => (s._id || s.id) === idStr);
    })
    .filter(Boolean);

  // Derived recommendations based on preferences and CGPA
  const cgpa = user?.academicInfo?.[0]?.cgpa ? parseFloat(user.academicInfo[0].cgpa) : undefined;
  const preferredSubjects = user?.preferences?.subjects || [];
  const preferredDegrees = user?.preferences?.degreeLevels || [];

  const recommendedPrograms = allPrograms.filter((p) => {
    if (p.status !== "active") return false;
    if (preferredSubjects.length && preferredSubjects[0] !== "All Subjects" && p.subjectGroups) {
      if (!preferredSubjects.some((s) => p.subjectGroups.includes(s))) return false;
    }
    if (preferredDegrees.length && preferredDegrees[0] !== "All Levels" && p.courseType) {
      if (!preferredDegrees.some((d) => p.courseType.toLowerCase().includes(d.toLowerCase()))) return false;
    }
    if (cgpa && p.cgpaRequirement) {
      const required = parseFloat(p.cgpaRequirement);
      if (!Number.isNaN(required) && cgpa < required) return false;
    }
    return true;
  }).slice(0, 3);

  const recommendedScholarships = allScholarships.filter((s) => {
    if (s.status !== "active") return false;
    if (preferredSubjects.length && preferredSubjects[0] !== "All Subjects" && s.subjectGroups) {
      if (!preferredSubjects.some((subj) => s.subjectGroups.includes(subj))) return false;
    }
    if (preferredDegrees.length && preferredDegrees[0] !== "All Levels" && s.courseType) {
      if (!preferredDegrees.some((d) => s.courseType.toLowerCase().includes(d.toLowerCase()))) return false;
    }
    if (cgpa && s.cgpaRequirement) {
      const required = parseFloat(s.cgpaRequirement);
      if (!Number.isNaN(required) && cgpa < required) return false;
    }
    return true;
  }).slice(0, 3);

  // Alerts based on matches, deadlines, and simple system notices
  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);

  const matchAlerts = [
    ...recommendedPrograms.map((p) => ({
      id: `prog-${p.id}`,
      type: "admission" as const,
      title: `Program match: ${p.title}`,
      date: p.createdAt || todayStr,
      read: false,
    })),
    ...recommendedScholarships.map((s) => ({
      id: `sch-${s.id}`,
      type: "scholarship" as const,
      title: `Scholarship match: ${s.title}`,
      date: s.createdAt || todayStr,
      read: false,
    })),
  ];

  const deadlineAlerts = [
    ...recommendedPrograms,
    ...recommendedScholarships,
  ]
    .filter((item) => {
      const raw = "deadline" in item ? item.deadline : undefined;
      if (!raw) return false;
      const d = new Date(raw);
      if (Number.isNaN(d.getTime())) return false;
      const diffDays = (d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
      return diffDays >= 0 && diffDays <= 14;
    })
    .map((item) => ({
      id: `deadline-${"title" in item ? item.title : item.id}`,
      type: "deadline" as const,
      title: `Upcoming deadline: ${"title" in item ? item.title : item.id}`,
      date: todayStr,
      read: false,
    }));

  const systemAlerts = (() => {
    const list: { id: string; type: "system"; title: string; date: string; read: boolean }[] = [];
    if (user && user.subscriptionStatus !== "active") {
      list.push({
        id: "system-subscription",
        type: "system",
        title: "Activate Pro to unlock visa guidance & direct applications",
        date: todayStr,
        read: false,
      });
    }
    if (user && (user.profileCompletion || 0) < 70) {
      list.push({
        id: "system-profile",
        type: "system",
        title: "Complete your profile to get better matches",
        date: todayStr,
        read: false,
      });
    }
    return list;
  })();

  const alerts = [...matchAlerts, ...deadlineAlerts, ...systemAlerts].slice(0, 5);

  const unreadAlerts = alerts;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Welcome Banner */}
        <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-accent/5">
          <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-xl font-bold text-foreground">
                Welcome back, {user?.name?.split(" ")[0]}! 👋
              </h2>
              <p className="text-sm text-muted-foreground">
                {user?.studentTier === "guest" 
                  ? "Complete your registration to access all features."
                  : `Your profile is ${profileCompletion}% complete. Complete it to get better matches.`}
              </p>
              {user?.studentTier !== "guest" && (
                <div className="mt-3 max-w-xs">
                  <Progress value={profileCompletion} className="h-2" />
                </div>
              )}
            </div>
            {user?.studentTier !== "guest" && (
              <Button asChild className="bg-accent text-accent-foreground hover:bg-accent/90 font-semibold">
                <Link to="/dashboard/profile">Complete Profile <ArrowRight className="ml-2 h-4 w-4" /></Link>
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Subscription Status for Registered/Pro Users */}
        {isRegistered && !isPro && (
          <Card className="border-accent/20 bg-gradient-to-r from-accent/5 to-primary/5">
            <CardContent className="p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="font-semibold text-foreground">Upgrade to Pro</h3>
                  <p className="text-sm text-muted-foreground">
                    Unlock direct application submission, AI chatbot guidance, and visa documentation support.
                  </p>
                </div>
                <Button
                  asChild
                  className="bg-accent text-accent-foreground hover:bg-accent/90 font-semibold"
                >
                  <Link to="/dashboard/subscription">
                    <CreditCard className="mr-2 h-4 w-4" /> Upgrade Now
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Pro User Features */}
        {isPro && (
          <div className="grid gap-4 sm:grid-cols-3">
            <Card className="cursor-pointer transition-shadow hover:shadow-md">
              <CardContent className="flex items-center gap-3 p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <MessageSquare className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold">AI Chatbot</p>
                  <p className="text-xs text-muted-foreground">Get guidance 24/7</p>
                </div>
              </CardContent>
            </Card>
            <Link to="/dashboard/visa-hub">
              <Card className="cursor-pointer transition-shadow hover:shadow-md border-accent/40 bg-gradient-to-r from-accent/5 to-primary/5">
                <CardContent className="flex items-center gap-3 p-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10">
                    <FileText className="h-5 w-5 text-accent" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Visa & Doc Guide</p>
                    <p className="text-xs text-muted-foreground">Country guides, checklists & templates</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
            <Card className="cursor-pointer transition-shadow hover:shadow-md">
              <CardContent className="flex items-center gap-3 p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10">
                  <CheckCircle2 className="h-5 w-5 text-success" />
                </div>
                <div>
                  <p className="text-sm font-semibold">Applications</p>
                  <p className="text-xs text-muted-foreground">Track your submissions</p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Quick Actions */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Link to="/programs">
            <Card className="cursor-pointer transition-shadow hover:shadow-md">
              <CardContent className="flex items-center gap-3 p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <BookOpen className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold">Browse Programs</p>
                  <p className="text-xs text-muted-foreground">Discover opportunities</p>
                </div>
              </CardContent>
            </Card>
          </Link>
          {isRegistered && (
            <>
              <Link to="/dashboard/profile">
                <Card className="cursor-pointer transition-shadow hover:shadow-md">
                  <CardContent className="flex items-center gap-3 p-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10">
                      <User className="h-5 w-5 text-accent" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">Edit Profile</p>
                      <p className="text-xs text-muted-foreground">Update your info</p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
              <Link to="/dashboard/alerts">
                <Card className="cursor-pointer transition-shadow hover:shadow-md">
                  <CardContent className="flex items-center gap-3 p-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10">
                      <Bell className="h-5 w-5 text-success" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">Alerts</p>
                      <p className="text-xs text-muted-foreground">{unreadAlerts.length} unread</p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
              {isPro && (
                <Link to="/dashboard/visa-hub">
                  <Card className="cursor-pointer transition-shadow hover:shadow-md border-primary/30">
                    <CardContent className="flex items-center gap-3 p-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                        <FileText className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold">Visa & Doc Guide</p>
                        <p className="text-xs text-muted-foreground">Start your visa checklist</p>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              )}
            </>
          )}
        </div>

        {/* Shortlist Section - Only for Registered/Pro */}
        {isRegistered && (shortlistedPrograms.length > 0 || shortlistedScholarships.length > 0) && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg flex items-center gap-2">
                <Heart className="h-5 w-5 text-primary" />
                My Shortlist
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {isLoadingData ? (
                 <p className="text-sm text-muted-foreground">Loading shortlist...</p>
              ) : (
                <>
              {shortlistedPrograms.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold mb-3">Programs</h4>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {shortlistedPrograms.map((program) => (
                      program && (
                        <Card key={program.id} className="border">
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between mb-2">
                              <div className="flex items-center gap-2">
                                <span className="text-lg">🏫</span>
                                <Badge variant="secondary" className="text-xs">{program.degreeLevel}</Badge>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 w-6 p-0"
                                onClick={() => removeFromShortlist(program._id || program.id)}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                            <h4 className="mb-1 font-semibold text-sm">{program.title}</h4>
                            <p className="text-xs text-muted-foreground mb-3">{program.university || program.owner?.name}</p>
                            <Button variant="outline" size="sm" className="w-full" asChild>
                              <Link to={`/programs/${program._id || program.id}`}>View Details</Link>
                            </Button>
                          </CardContent>
                        </Card>
                      )
                    ))}
                  </div>
                </div>
              )}
              {shortlistedScholarships.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold mb-3">Scholarships</h4>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {shortlistedScholarships.map((scholarship) => (
                      scholarship && (
                        <Card key={scholarship.id} className="border">
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between mb-2">
                              <div className="flex items-center gap-2">
                                <span className="text-lg">🎓</span>
                                <Badge
                                  className={
                                    scholarship.type === "Fully-Funded"
                                      ? "bg-success text-success-foreground"
                                      : ""
                                  }
                                >
                                  {scholarship.type}
                                </Badge>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 w-6 p-0"
                                onClick={() => removeFromShortlist(scholarship._id || scholarship.id)}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                            <h4 className="mb-1 font-semibold text-sm">{scholarship.title}</h4>
                            <p className="text-xs text-muted-foreground mb-3">{scholarship.organization || scholarship.owner?.name}</p>
                            <Button variant="outline" size="sm" className="w-full" asChild>
                              <Link to={`/scholarships/${scholarship._id || scholarship.id}`}>View Details</Link>
                            </Button>
                          </CardContent>
                        </Card>
                      )
                    ))}
                  </div>
                </div>
              )}
              </>
              )}
            </CardContent>
          </Card>
        )}

        {/* Your Matches - Only for Registered/Pro */}
        {isRegistered && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">Your Matches</CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/programs">View all <ArrowRight className="ml-1 h-3 w-3" /></Link>
              </Button>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {isLoadingData ? (
                   <p className="text-sm text-muted-foreground col-span-full">Loading recommendations...</p>
                ) : (
                  recommendedPrograms.map((p) => (
                    <Card key={p._id || p.id} className="border">
                      <CardContent className="p-4">
                        <div className="mb-2 flex items-center gap-2">
                          <span className="text-lg">🏫</span>
                          <Badge variant="secondary" className="text-xs">{p.degreeLevel}</Badge>
                        </div>
                        <h4 className="mb-1 font-semibold text-sm">{p.title}</h4>
                        <p className="text-xs text-muted-foreground">{p.university || p.owner?.name}</p>
                        <div className="mt-3 flex items-center gap-1 text-xs text-accent">
                          <Star className="h-3 w-3 fill-accent" />
                          <span className="font-medium">95% match</span>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Recent Alerts - Only for Registered/Pro */}
        {isRegistered && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">Recent Alerts</CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/dashboard/alerts">View all <ArrowRight className="ml-1 h-3 w-3" /></Link>
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {alerts.slice(0, 3).map((alert) => (
                <div key={alert.id} className="flex items-start gap-3 rounded-lg border p-3">
                  {!alert.read && <div className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />}
                  <div className="min-w-0 flex-1">
                    <p className={`text-sm ${!alert.read ? "font-semibold" : "font-medium"}`}>{alert.title}</p>
                    <p className="text-xs text-muted-foreground">{alert.date}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
};

export default StudentDashboard;

