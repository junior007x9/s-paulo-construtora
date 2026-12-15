import { listProjects } from "@/lib/db";
import { HomeExperience } from "@/components/HomeExperience";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const projects = await listProjects();
  return <HomeExperience projects={projects} />;
}
