import { useMemo, useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, FileText, Mail, School, User, Calendar, CheckCircle2, XCircle } from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";

const ApplicationDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [application, setApplication] = useState<any>(null);
  const [program, setProgram] = useState<any>(null);
  const [scholarship, setScholarship] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const fetchApp = async () => {
      try {
        const res = await api.get(`/applications/${id}`);
        const appData = res.data.data;
        setApplication(appData);

        if (appData.program || appData.programId) {
           const pid = appData.program?._id || appData.program || appData.programId;
           const pRes = await api.get(`/programs/${pid}`);
           setProgram(pRes.data.data);
        }
        if (appData.scholarship || appData.scholarshipId) {
           const sid = appData.scholarship?._id || appData.scholarship || appData.scholarshipId;
           const sRes = await api.get(`/scholarships/${sid}`);
           setScholarship(sRes.data.data);
        }
      } catch (err) {
        console.error("Failed to load application details", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchApp();
  }, [id]);

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="p-4 md:p-6 space-y-4 text-center">Loading application...</div>
      </DashboardLayout>
    );
  }

  if (!application) {
    return (
      <DashboardLayout>
        <div className="p-4 md:p-6 space-y-4">
          <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Back
          </Button>
          <Card>
            <CardContent className="p-6 text-sm text-muted-foreground">
              Application not found or has been removed.
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  const isAccepted = application.status === "accepted";
  const isRejected = application.status === "rejected";

  return (
    <DashboardLayout>
      <div className="p-4 md:p-6 space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Back
          </Button>
          <div>
            <h2 className="font-display text-xl font-bold">Application Detail</h2>
            <p className="text-sm text-muted-foreground">
              Full student profile and submitted information for this application.
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-4 w-4" />
                {application.student?.name || application.studentName}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="flex flex-wrap gap-3">
                <Badge variant="outline" className="flex items-center gap-1">
                  <Mail className="h-3 w-3" />
                  {application.student?.email || application.studentEmail}
                </Badge>
                <Badge variant="outline" className="flex items-center gap-1">
                  <School className="h-3 w-3" />
                  CGPA: {application.student?.academicInfo?.[0]?.cgpa || application.studentCgpa}
                </Badge>
                <Badge variant="outline" className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  Applied: {new Date(application.createdAt || application.appliedDate).toLocaleDateString()}
                </Badge>
                <Badge
                  className="flex items-center gap-1"
                  variant={
                    isAccepted ? "default" : isRejected ? "destructive" : "secondary"
                  }
                >
                  {isAccepted && <CheckCircle2 className="h-3 w-3" />}
                  {isRejected && <XCircle className="h-3 w-3" />}
                  Status: {application.status.replace("_", " ")}
                </Badge>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-muted-foreground">Submitted Documents</p>
                {application.documents && application.documents.length > 0 ? (
                  <ul className="list-disc pl-5 space-y-1">
                    {application.documents.map((doc) => (
                      <li key={doc}>{doc}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-muted-foreground">No specific documents listed for this application.</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Applied Opportunity
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              {program && (
                <div className="space-y-1">
                  <p className="font-semibold">{program.title}</p>
                  <p className="text-xs text-muted-foreground">{program.owner?.name || program.ownerName}</p>
                  <p className="text-xs text-muted-foreground">Deadline: {new Date(program.deadline).toLocaleDateString()}</p>
                  <p className="text-xs text-muted-foreground mt-2 line-clamp-3">{program.description}</p>
                </div>
              )}
              {scholarship && (
                <div className="space-y-1">
                  <p className="font-semibold">{scholarship.title}</p>
                  <p className="text-xs text-muted-foreground">{scholarship.owner?.name || scholarship.ownerName}</p>
                  <p className="text-xs text-muted-foreground">Deadline: {new Date(scholarship.deadline).toLocaleDateString()}</p>
                  <p className="text-xs text-muted-foreground mt-2 line-clamp-3">{scholarship.description}</p>
                </div>
              )}
              {!program && !scholarship && (
                <p className="text-xs text-muted-foreground">Linked program or scholarship could not be found.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ApplicationDetail;

