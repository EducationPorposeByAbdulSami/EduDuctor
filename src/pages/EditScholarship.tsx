import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useAuth } from "@/contexts/AuthContext";
import { api } from "@/lib/api";
import NotFound from "./NotFound";

const EditScholarship = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const [formData, setFormData] = useState({
    type: "",
    courseType: "",
    subjectGroups: "",
    registrationEndDate: "",
    cgpaRequirement: "",
    feeCompensation: "",
    scholarshipDescription: "",
    requirements: "",
  });

  useEffect(() => {
    if (!id || !user) {
      setNotFound(true);
      return;
    }
    const loadScholarship = async () => {
      try {
        const res = await api.get(`/scholarships/${id}`);
        const existing = res.data.data;
        if (!existing || (existing.owner?._id !== (user._id || (user as any).id) && existing.ownerId !== (user._id || (user as any).id))) {
          setNotFound(true);
          return;
        }
        setFormData({
          type: existing.type === "Fully-Funded" ? "fully-funded" : "partial",
          courseType: existing.courseType || "",
          subjectGroups: existing.subjectGroups || "",
          registrationEndDate: existing.deadline || "",
          cgpaRequirement: existing.cgpaRequirement || "",
          feeCompensation: existing.amount.replace(/[^0-9.]/g, "") || "",
          scholarshipDescription: existing.description || "",
          requirements: existing.requirements || "",
        });
      } catch (err) {
        console.error("Failed to load scholarship", err);
        setNotFound(true);
      }
    };
    loadScholarship();
  }, [id, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !user) return;
    setLoading(true);

    try {
      await api.put(`/scholarships/${id}`, {
        title: `${formData.courseType === "masters" ? "Master's" : formData.courseType === "phd" ? "PhD" : "Bachelor's"} Scholarship - ${formData.subjectGroups}`,
        type: formData.type === "fully-funded" ? "Fully-Funded" : "Partial",
        deadline: formData.registrationEndDate,
        cgpaRequirement: formData.cgpaRequirement,
        amount: `$${formData.feeCompensation}`,
        description: formData.scholarshipDescription,
        requirements: formData.requirements,
        subjectGroups: formData.subjectGroups,
        courseType: formData.courseType,
      });

      toast({ title: "Scholarship updated successfully!" });
      navigate("/dashboard/scholarships");
    } catch (err: any) {
      toast({ title: "Failed to update scholarship", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  if (notFound) {
    return <NotFound />;
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate("/dashboard/scholarships")}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Back
          </Button>
          <h1 className="font-display text-2xl font-bold">Edit Scholarship</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
              <CardDescription>Update scholarship details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="type">Type *</Label>
                  <Select value={formData.type} onValueChange={(value) => handleChange("type", value)} required>
                    <SelectTrigger id="type">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="partial">Partial</SelectItem>
                      <SelectItem value="fully-funded">Fully-Funded</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="courseType">Course Type *</Label>
                  <Select
                    value={formData.courseType}
                    onValueChange={(value) => handleChange("courseType", value)}
                    required
                  >
                    <SelectTrigger id="courseType">
                      <SelectValue placeholder="Select course type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bachelors">Bachelor's degree</SelectItem>
                      <SelectItem value="masters">Master's degree</SelectItem>
                      <SelectItem value="phd">PhD / Doctorate</SelectItem>
                      <SelectItem value="cross-faculty">Cross-faculty graduate and research school</SelectItem>
                      <SelectItem value="prep">Prep course</SelectItem>
                      <SelectItem value="language">Language course</SelectItem>
                      <SelectItem value="short">Short course</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="subjectGroups">Subject Groups *</Label>
                  <Input
                    id="subjectGroups"
                    value={formData.subjectGroups}
                    onChange={(e) => handleChange("subjectGroups", e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="registrationEndDate">Application Deadline *</Label>
                  <Input
                    id="registrationEndDate"
                    type="date"
                    value={formData.registrationEndDate}
                    onChange={(e) => handleChange("registrationEndDate", e.target.value)}
                    required
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Eligibility & Funding</CardTitle>
              <CardDescription>Update academic and funding settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="cgpaRequirement">CGPA Requirement *</Label>
                  <Input
                    id="cgpaRequirement"
                    type="number"
                    step="0.1"
                    value={formData.cgpaRequirement}
                    onChange={(e) => handleChange("cgpaRequirement", e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="feeCompensation">Funding Amount *</Label>
                  <Input
                    id="feeCompensation"
                    type="number"
                    value={formData.feeCompensation}
                    onChange={(e) => handleChange("feeCompensation", e.target.value)}
                    required
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Additional Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="scholarshipDescription">Scholarship Description *</Label>
                <Textarea
                  id="scholarshipDescription"
                  rows={6}
                  value={formData.scholarshipDescription}
                  onChange={(e) => handleChange("scholarshipDescription", e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="requirements">Requirements *</Label>
                <Textarea
                  id="requirements"
                  rows={4}
                  value={formData.requirements}
                  onChange={(e) => handleChange("requirements", e.target.value)}
                  required
                />
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-4">
            <Button type="button" variant="outline" onClick={() => navigate("/dashboard/scholarships")}>
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-accent text-accent-foreground hover:bg-accent/90 font-semibold"
              disabled={loading}
            >
              <Save className="mr-2 h-4 w-4" /> {loading ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
};

export default EditScholarship;

