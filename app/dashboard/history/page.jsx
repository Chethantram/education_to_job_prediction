"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import axios from "axios";
import { Search, ChevronLeft, ChevronRight, Calendar } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, useMemo } from "react";
import { toast } from "sonner";

const PAGE_SIZE = 5;

export default function HistoryPage() {
  const [result, setResult] = useState([]);
  const [isPredictionLoading, setIsPredictionLoading] = useState(true);
  const searchParams = useSearchParams();
  const userId = searchParams.get("userId");

  // Filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [confidenceFilter, setConfidenceFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

//   Fetch prediction history on mount and when userId changes
  useEffect(() => {
    const getPredictionHistory = async () => {
      try {
        const { data } = await axios.get(`/api/predict-job?userId=${userId}`, {
          withCredentials: true,
        });
        setResult(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Failed to fetch prediction history:", error);
        toast.error("Could not load prediction history.");
      } finally {
        setIsPredictionLoading(false);
      }
    };

    getPredictionHistory();
  }, [userId]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, confidenceFilter, dateFrom, dateTo]);

  // --- Stats ---
  const stats = useMemo(() => {
    if (!result.length) return { total: 0, avgConfidence: null, topRole: null };

    const total = result.length;

    const avgConfidence =
      result.reduce((sum, p) => sum + parseFloat(p.confidenceScores || "0"), 0) / total;

    const roleCounts = result.reduce((acc, p) => {
      const role = p.predictedRoles || "Unknown";
      acc[role] = (acc[role] || 0) + 1;
      return acc;
    }, {});
    const topRole = Object.entries(roleCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "—";

    return { total, avgConfidence, topRole };
  }, [result]);

  // --- Filtered results ---
  const filteredResults = useMemo(() => {
    return result.filter((prediction) => {
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        !query ||
        prediction.degree?.toLowerCase().includes(query) ||
        prediction.predictedRoles?.toLowerCase().includes(query) ||
        prediction.specialization?.toLowerCase().includes(query);

      const score = parseFloat(prediction.confidenceScores || "0");
      const matchesConfidence =
        confidenceFilter === "all" ||
        (confidenceFilter === "50" && score > 50) ||
        (confidenceFilter === "60" && score > 60) ||
        (confidenceFilter === "70" && score > 70) ||
        (confidenceFilter === "80" && score > 80) ||
        (confidenceFilter === "90" && score > 90);

      const predDate = prediction.createdAt ? new Date(prediction.createdAt) : null;
      const matchesFrom = !dateFrom || (predDate && predDate >= new Date(dateFrom));
      const matchesTo =
        !dateTo || (predDate && predDate <= new Date(dateTo + "T23:59:59"));

      return matchesSearch && matchesConfidence && matchesFrom && matchesTo;
    });
  }, [result, searchQuery, confidenceFilter, dateFrom, dateTo]);

  // --- Pagination ---
  const totalPages = Math.max(1, Math.ceil(filteredResults.length / PAGE_SIZE));
  const paginatedResults = filteredResults.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  // Build page number buttons (show up to 5 around current page)
  const pageNumbers = useMemo(() => {
    const pages = [];
    const start = Math.max(1, currentPage - 2);
    const end = Math.min(totalPages, start + 4);
    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  }, [currentPage, totalPages]);

  const handleClearAll = () => {
    setSearchQuery("");
    setConfidenceFilter("all");
    setDateFrom("");
    setDateTo("");
    setShowDatePicker(false);
  };

  const hasActiveFilters = searchQuery || confidenceFilter !== "all" || dateFrom || dateTo;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-1">
          Prediction History Log
        </h2>
        <p className="text-muted-foreground">
          Manage and review your past career path simulations based on educational background.
        </p>
      </div>

      {/* Stats Cards — all dynamic */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-card rounded-lg border border-border p-4">
          <p className="text-sm text-muted-foreground mb-1">TOTAL PREDICTIONS</p>
          <p className="text-3xl font-bold text-foreground">
            {isPredictionLoading ? "..." : stats.total}
          </p>
        </div>
        <div className="bg-card rounded-lg border border-border p-4">
          <p className="text-sm text-muted-foreground mb-1">AVG. CONFIDENCE</p>
          <p className="text-3xl font-bold text-foreground">
            {isPredictionLoading
              ? "..."
              : stats.avgConfidence !== null
              ? `${stats.avgConfidence.toFixed(1)}%`
              : "—"}
          </p>
          {stats.avgConfidence !== null && (
            <p className="text-xs text-green-600 font-medium mt-1">📈 Trending up</p>
          )}
        </div>
        <div className="bg-card rounded-lg border border-border p-4">
          <p className="text-sm text-muted-foreground mb-1">MOST PREDICTED ROLE</p>
          <p className="text-2xl font-bold text-primary">
            {isPredictionLoading ? "..." : stats.topRole ?? "—"}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="space-y-3">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by degree, role, or keyword..."
              className="pl-10 bg-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <Button
            variant={showDatePicker || dateFrom || dateTo ? "default" : "outline"}
            onClick={() => setShowDatePicker((prev) => !prev)}
            className="gap-2"
          >
            <Calendar className="h-4 w-4" />
            {dateFrom || dateTo
              ? `${dateFrom || "..."} → ${dateTo || "..."}`
              : "Date Range"}
          </Button>

          <Select value={confidenceFilter} onValueChange={setConfidenceFilter}>
            <SelectTrigger className="w-full md:w-48">
              <SelectValue placeholder="All Confidence" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Confidence</SelectItem>
              <SelectItem value="50">Confidence &gt; 50%</SelectItem>
              <SelectItem value="60">Confidence &gt; 60%</SelectItem>
              <SelectItem value="70">Confidence &gt; 70%</SelectItem>
              <SelectItem value="80">Confidence &gt; 80%</SelectItem>
              <SelectItem value="90">Confidence &gt; 90%</SelectItem>
            </SelectContent>
          </Select>

          <Button
            variant="ghost"
            onClick={handleClearAll}
            disabled={!hasActiveFilters}
            className="text-muted-foreground hover:text-foreground"
          >
            Clear All
          </Button>
        </div>

        {/* Inline date pickers */}
        {showDatePicker && (
          <div className="flex items-center gap-3 p-3 bg-secondary rounded-lg border border-border">
            <span className="text-sm text-muted-foreground font-medium">From</span>
            <Input
              type="date"
              className="w-auto bg-input"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
            />
            <span className="text-sm text-muted-foreground font-medium">To</span>
            <Input
              type="date"
              className="w-auto bg-input"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
            />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => { setDateFrom(""); setDateTo(""); }}
              className="text-muted-foreground"
            >
              Reset
            </Button>
          </div>
        )}

        {/* Active filter chips */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span>Showing {filteredResults.length} of {result.length} results</span>
            {searchQuery && (
              <span className="bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                Search: "{searchQuery}"
              </span>
            )}
            {confidenceFilter !== "all" && (
              <span className="bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                Confidence &gt; {confidenceFilter}%
              </span>
            )}
            {(dateFrom || dateTo) && (
              <span className="bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                {dateFrom || "..."} → {dateTo || "..."}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Table */}
      <div className="border border-border rounded-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-secondary border-b border-border">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase">Date</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase">Degree / Specialization</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase">Predicted Role</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase">Confidence</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {isPredictionLoading ? (
              <tr>
                <td colSpan={5} className="px-6 py-10 text-center text-muted-foreground text-sm">
                  Loading predictions...
                </td>
              </tr>
            ) : paginatedResults.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-10 text-center text-muted-foreground text-sm">
                  {hasActiveFilters
                    ? "No results match your filters. Try clearing some."
                    : "No prediction history found."}
                </td>
              </tr>
            ) : (
              paginatedResults.map((prediction, idx) => (
                <tr key={prediction.id ?? idx} className="hover:bg-secondary transition-colors">
                  <td className="px-6 py-4 text-sm text-foreground">
                    {prediction.createdAt?.split("T")[0] || "Unknown Date"}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <div className="text-foreground font-medium">{prediction.degree}</div>
                    <div className="text-xs text-muted-foreground">{prediction.specialization}</div>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span className="text-primary font-medium">{prediction.predictedRoles}</span>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-2 bg-blue-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary"
                          style={{
                            width: prediction?.confidenceScores
                              ? `${parseFloat(prediction.confidenceScores)}%`
                              : "0%",
                          }}
                        />
                      </div>
                      <span className="text-foreground font-medium">
                        {prediction?.confidenceScores
                          ? `${Math.round(parseFloat(prediction.confidenceScores))}%`
                          : "0%"}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <Button variant="ghost" size="sm" className="text-primary hover:text-primary/90">
                      View Details →
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing{" "}
          {filteredResults.length === 0
            ? 0
            : (currentPage - 1) * PAGE_SIZE + 1}
          –{Math.min(currentPage * PAGE_SIZE, filteredResults.length)} of{" "}
          {filteredResults.length} results
        </p>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((p) => p - 1)}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          {/* Show first page + ellipsis if needed */}
          {pageNumbers[0] > 1 && (
            <>
              <Button variant="outline" size="sm" onClick={() => setCurrentPage(1)}>1</Button>
              {pageNumbers[0] > 2 && <span className="text-muted-foreground">...</span>}
            </>
          )}

          {pageNumbers.map((page) => (
            <Button
              key={page}
              variant={page === currentPage ? "default" : "outline"}
              size="sm"
              className={page === currentPage ? "bg-primary" : ""}
              onClick={() => setCurrentPage(page)}
            >
              {page}
            </Button>
          ))}

          {/* Show last page + ellipsis if needed */}
          {pageNumbers[pageNumbers.length - 1] < totalPages && (
            <>
              {pageNumbers[pageNumbers.length - 1] < totalPages - 1 && (
                <span className="text-muted-foreground">...</span>
              )}
              <Button variant="outline" size="sm" onClick={() => setCurrentPage(totalPages)}>
                {totalPages}
              </Button>
            </>
          )}

          <Button
            variant="outline"
            size="icon"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((p) => p + 1)}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* CTA */}
      <div className="bg-primary rounded-lg p-8 text-center mt-8">
        <h3 className="text-2xl font-bold text-primary-foreground mb-3">
          Refine your Career Path
        </h3>
        <p className="text-primary-foreground/90 mb-6">
          Our ML model is updated weekly with new industry trends. Start a new prediction today
          to see how recent certifications might impact your projected role.
        </p>
        <Button variant="secondary">Update Profile</Button>
      </div>
    </div>
  );
}