import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Clock, GraduationCap } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const FeaturedPrograms = () => {
  const [featured, setFeatured] = useState<any[]>([]);

  useEffect(() => {
    const fetchPrograms = async () => {
      try {
        const response = await api.get("/programs");
        const list = (response.data.data || []).slice(0, 3).map((p: any) => ({
          id: p._id || p.id,
          name: p.title,
          university: p.owner?.name || p.ownerName || "—",
          countryFlag: "🏫",
          degreeLevel: p.courseType === "masters" ? "Master's" : p.courseType === "phd" ? "PhD" : p.courseType || "—",
          country: "—",
          duration: p.courseDuration || "—",
          eligibility: p.requirements || "—",
        }));
        setFeatured(list);
      } catch (err) {
        console.error("Failed to load featured programs", err);
      }
    };
    fetchPrograms();
  }, []);

  return (
    <section className="bg-secondary py-20">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <h2 className="font-display text-3xl font-bold text-foreground sm:text-4xl">
            Featured Programs
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
            Explore top-rated programs from our partner universities around the world
          </p>
        </motion.div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((program, index) => (
            <motion.div
              key={program.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="flex h-full flex-col overflow-hidden transition-shadow hover:shadow-lg">
                <div className="bg-primary/5 p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-2xl">
                      {program.countryFlag}
                    </div>
                    <Badge variant="secondary" className="font-medium">
                      {program.degreeLevel}
                    </Badge>
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold text-foreground">
                    {program.name}
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">{program.university}</p>
                </div>
                <CardContent className="flex-1 pt-4">
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      {program.country}
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      {program.duration}
                    </div>
                    <div className="flex items-center gap-2">
                      <GraduationCap className="h-4 w-4" />
                      {program.eligibility}
                    </div>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button variant="outline" className="w-full" asChild>
                    <Link to="/programs">View Details</Link>
                  </Button>
                </CardFooter>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Button asChild size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90 font-semibold">
            <Link to="/programs">Browse All Programs →</Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default FeaturedPrograms;
