import { useState } from "react";
import { useNavigate } from "react-router-dom";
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

const CreateScholarship = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    year: "",
    type: "",
    courseType: "",
    subjectGroups: "",
    registrationStartDate: "",
    registrationEndDate: "",
    cgpaRequirement: "",
    scholarshipStartDate: "",
    scholarshipEndDate: "",
    feeCompensation: "",
    scholarshipDescription: "",
    requirements: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    
    try {
      await api.post("/scholarships", {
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
      
      toast({ title: "Scholarship created successfully!" });
      navigate("/dashboard");
    } catch (err: any) {
      toast({ title: "Failed to create scholarship", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate("/dashboard")}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Back
          </Button>
          <h1 className="font-display text-2xl font-bold">Create New Scholarship</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
              <CardDescription>Enter the basic details for your scholarship</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="year">Year *</Label>
                  <Input id="year" type="number" placeholder="2026" value={formData.year} onChange={(e) => handleChange("year", e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="type">Type *</Label>
                  <Select value={formData.type} onValueChange={(value) => handleChange("type", value)} required>
                    <SelectTrigger id="type"><SelectValue placeholder="Select type" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="partial">Partial</SelectItem>
                      <SelectItem value="fully-funded">Fully-Funded</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="courseType">Course Type *</Label>
                  <Select value={formData.courseType} onValueChange={(value) => handleChange("courseType", value)} required>
                    <SelectTrigger id="courseType"><SelectValue placeholder="Select course type" /></SelectTrigger>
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
                  <Input id="subjectGroups" placeholder="e.g. Computer Science, Engineering" value={formData.subjectGroups} onChange={(e) => handleChange("subjectGroups", e.target.value)} required />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Registration Dates</CardTitle>
              <CardDescription>Set the registration period for applications</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="registrationStartDate">Registration Start Date *</Label>
                  <Input id="registrationStartDate" type="date" value={formData.registrationStartDate} onChange={(e) => handleChange("registrationStartDate", e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="registrationEndDate">Registration End Date *</Label>
                  <Input id="registrationEndDate" type="date" value={formData.registrationEndDate} onChange={(e) => handleChange("registrationEndDate", e.target.value)} required />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Scholarship Details</CardTitle>
              <CardDescription>Eligibility and compensation information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="cgpaRequirement">CGPA Requirement *</Label>
                  <Input id="cgpaRequirement" type="number" step="0.1" placeholder="e.g. 3.5" value={formData.cgpaRequirement} onChange={(e) => handleChange("cgpaRequirement", e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="feeCompensation">Fee Compensation *</Label>
                  <Input id="feeCompensation" type="number" placeholder="e.g. 5000" value={formData.feeCompensation} onChange={(e) => handleChange("feeCompensation", e.target.value)} required />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Scholarship Period</CardTitle>
              <CardDescription>Start and end dates for the scholarship</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="scholarshipStartDate">Scholarship Start Date *</Label>
                  <Input id="scholarshipStartDate" type="date" value={formData.scholarshipStartDate} onChange={(e) => handleChange("scholarshipStartDate", e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="scholarshipEndDate">Scholarship End Date *</Label>
                  <Input id="scholarshipEndDate" type="date" value={formData.scholarshipEndDate} onChange={(e) => handleChange("scholarshipEndDate", e.target.value)} required />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Additional Information</CardTitle>
              <CardDescription>Scholarship description and requirements</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="scholarshipDescription">Scholarship Description *</Label>
                <Textarea id="scholarshipDescription" placeholder="Describe the scholarship in detail..." rows={6} value={formData.scholarshipDescription} onChange={(e) => handleChange("scholarshipDescription", e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="requirements">Requirements *</Label>
                <Textarea id="requirements" placeholder="List all requirements (e.g. IELTS 6.5, Bachelor's degree, etc.)" rows={4} value={formData.requirements} onChange={(e) => handleChange("requirements", e.target.value)} required />
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-4">
            <Button type="button" variant="outline" onClick={() => navigate("/dashboard")}>Cancel</Button>
            <Button type="submit" className="bg-accent text-accent-foreground hover:bg-accent/90 font-semibold" disabled={loading}>
              <Save className="mr-2 h-4 w-4" /> {loading ? "Creating..." : "Create Scholarship"}
            </Button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
};

export default CreateScholarship;
