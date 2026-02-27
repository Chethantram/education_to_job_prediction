"use client";

import { useState, useEffect, useCallback, Suspense, lazy } from "react";
import { HelpCircle, ChevronRight } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import { useSearchParams } from "next/navigation";
import Loader from "@/components/Loader";

// Lazy load components
const ProfileHeader = lazy(() =>
  import("./_componenets/profile-headers").then((mod) => ({
    default: mod.ProfileHeader,
  }))
);
const PersonalInfoForm = lazy(() =>
  import("./_componenets/personal-info-form").then((mod) => ({
    default: mod.PersonalInfoForm,
  }))
);
const EducationPanel = lazy(() =>
  import("./_componenets/education-panel").then((mod) => ({
    default: mod.EducationPanel,
  }))
);

const CACHE_KEY = "userData";
const ONE_DAY = 24 * 60 * 60 * 1000;

function ProfilePageContent() {
  const searchParams = useSearchParams();
  const userId = searchParams.get("userId");

  const [snapshot, setSnapshot] = useState({ name: "", summary: "" });
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [summary, setSummary] = useState("");
  const [photoUrl, setPhotoUrl] = useState(null);
  const [education, setEducation] = useState([]);

  // Fetch user with localStorage caching
  const fetchUser = useCallback(async () => {
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Date.now() - parsed.timestamp < ONE_DAY) {
          const user = parsed.user;
          setName(user.name || "");
          setEmail(user.email || "");
          setSummary(user.summary || "");
          // setEducation(user.education || []);
          setSnapshot({ name: user.name || "", summary: user.summary || "" });
          return;
        }
      }

      const res = await axios.get("/api/auth/me", { withCredentials: true });
      if (res.status === 200 && res.data?.user) {
        const user = res.data.user;
        setName(user.name || "");
        setEmail(user.email || "");
        setSummary(user.summary || "");
        // setEducation(user.education || []);
        setSnapshot({ name: user.name || "", summary: user.summary || "" });

        localStorage.setItem(
          CACHE_KEY,
          JSON.stringify({ user, timestamp: Date.now() })
        );
      }
    } catch (error) {
      console.error(error);
      setName("");
      setEmail("");
      setSummary("");
      // setEducation([]);
      setSnapshot({ name: "", summary: "" });
      localStorage.removeItem(CACHE_KEY);
    }
  }, []);

  // Education CRUD
  const handleAddEducation = useCallback(async (record) => {
    try {
      const res = await axios.post("/api/user-education-details", {
        ...record,
        userId,
      });
      if (res.status === 200) {
        if (res.data?.education) {
          setEducation((prev) => [...prev, res.data.education]);
        }
        toast.success(res.data.message || "Educational details saved successfully!");
      } else {
        toast.error(res.data?.message || "Failed to save education.");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Error saving education.");
    }
  }, [userId]);

  const handleEditEducation = useCallback(async (id, record) => {
    try {
      const res = await axios.put("/api/update-details", {
        userId,
        educationId: id,
        educationData: { ...record },
      });
      if (res.status === 200) {
        const updatedRecord = res.data?.education || { ...record, id };
        setEducation((prev) => prev.map((r) => (r.id === id ? updatedRecord : r)));
        toast.success(res.data?.message || "Education updated successfully!");
      } else {
        toast.error(res.data?.message || "Failed to update education.");
      }
    } catch {
      toast.error("Error updating education.");
    }
  }, [userId]);

  const handleDeleteEducation = useCallback(async (educationId) => {
    try {
      const res = await axios.delete("/api/delete-education-details", {
        data: { userId, educationId },
      });
      if (res.status === 200) {
        setEducation((prev) => prev.filter((r) => r.id !== educationId));
        toast.success(res.data?.message || "Education deleted successfully!");
      } else {
        toast.error(res.data?.message || "Failed to delete education.");
      }
    } catch {
      toast.error("Error deleting education.");
    }
  }, [userId]);

    // Fetch education details on mount
    useEffect(() => {
      const fetchEducation = async () => {
  
        try {
          const { data } = await axios.get(`/api/user-education-details?userId=${userId}`, {
            withCredentials: true,
          });
          setEducation(data.education ? [data.education] : []); // Wrap in array for consistency
          console.log("Education Details:", data);
        } catch (error) {
          console.error("Failed to fetch education details:", error);
        }
      }
      fetchEducation();
    }, [userId]); 

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  return (
    <div className="flex min-h-screen bg-background">
      <main className=" flex-1 px-8 py-6">
        {/* Breadcrumb */}
        <div className="flex items-center justify-between">
          <nav className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <a href="/" className="hover:text-primary">Home</a>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-medium">User Profile</span>
          </nav>
          <a href="#" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            <HelpCircle className="h-4 w-4" /> Support
          </a>
        </div>

        {/* Header */}
        <div className="mt-6">
          <h1 className="text-2xl font-bold">Profile Management</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Update your information to receive more accurate job role predictions.
          </p>
        </div>

        {/* Lazy-loaded content */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_300px]">
          <div className="flex flex-col gap-6">
            <Suspense fallback={<Loader message="Loading profile header..." />}>
              <ProfileHeader
                name={name}
                photoUrl={photoUrl}
                onPhotoChange={(file) => setPhotoUrl(URL.createObjectURL(file))}
              />
            </Suspense>

            <Suspense fallback={<Loader message="Loading personal info form..." />}>
              <PersonalInfoForm
                name={name}
                email={email}
                summary={summary}
                onNameChange={setName}
                onSummaryChange={setSummary}
                onSave={() => setSnapshot({ name, summary })}
                onDiscard={() => {
                  setName(snapshot.name);
                  setSummary(snapshot.summary);
                }}
              />
            </Suspense>
          </div>

          <Suspense fallback={<Loader message="Loading education panel..." />}>
            <EducationPanel
              records={education}
              onAdd={handleAddEducation}
              onEdit={handleEditEducation}
              onDelete={handleDeleteEducation}
            />
          </Suspense>
        </div>
      </main>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<Loader message="Loading profile..." />}>
      <ProfilePageContent />
    </Suspense>
  );
}
