import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from "@tanstack/react-table";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { DownloadSimple, Trash } from "@phosphor-icons/react";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Input } from "@/components/ui/Input";
import { Panel, PanelContent } from "@/components/ui/Panel";
import { Select } from "@/components/ui/Select";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/DataState";
import { formatDate, formatPercent, getAcademicYearOptions } from "@/lib/utils";
import type { AdminAssessmentRow } from "@/types/api";

const ACADEMIC_YEARS = getAcademicYearOptions();

export function AdminAssessmentsPage() {
  const { t, i18n } = useTranslation();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [academicYear, setAcademicYear] = useState("");
  const [semester, setSemester] = useState<"" | "Ganjil" | "Genap">("");
  const [exporting, setExporting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AdminAssessmentRow | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  const queryParams = {
    page,
    page_size: 10,
    filter_mode: academicYear ? ("academic" as const) : ("all" as const),
    academic_year: academicYear || undefined,
    semester: academicYear && semester ? semester : undefined,
    search: debouncedSearch || undefined,
  };

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["admin-assessments", queryParams],
    queryFn: () => api.getAdminAssessments(queryParams),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.deleteAdminAssessment(id),
    onSuccess: () => {
      toast.success(t("admin.deletedSuccess"));
      setDeleteTarget(null);
      void queryClient.invalidateQueries({ queryKey: ["admin-assessments"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-analytics"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const handleExport = async () => {
    setExporting(true);
    try {
      await api.exportAdminAssessmentsCsv(queryParams);
      toast.success(t("admin.exportSuccess"));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Export failed.");
    } finally {
      setExporting(false);
    }
  };

  const columns = useMemo<ColumnDef<AdminAssessmentRow>[]>(
    () => [
      {
        id: "date",
        header: t("dashboard.historyColDate"),
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-muted">
            {formatDate(row.original.created_at, i18n.language)}
          </span>
        ),
      },
      {
        id: "student",
        header: t("admin.colStudent"),
        cell: ({ row }) => (
          <div className="min-w-[160px]">
            <p className="font-medium text-ink">{row.original.user_full_name}</p>
            <p className="font-data text-[11px] text-muted">
              {row.original.user_nim || "-"} / {row.original.user_program_studi || "-"}
            </p>
          </div>
        ),
      },
      {
        id: "components",
        header: "C1-C7",
        cell: ({ row }) => {
          const r = row.original;
          return (
            <span className="font-data text-[11px] text-muted whitespace-nowrap">
              {[r.c1, r.c2, r.c3, r.c4, r.c5, r.c6, r.c7].join(" ")}
            </span>
          );
        },
      },
      {
        id: "global",
        header: "PSQI",
        cell: ({ row }) => (
          <span className="font-data font-semibold text-ink">
            {row.original.global_psqi_score}
          </span>
        ),
      },
      {
        id: "result",
        header: t("dashboard.historyColMl"),
        cell: ({ row }) => (
          <Badge variant={row.original.predicted_result === "Baik" ? "good" : "poor"}>
            {row.original.predicted_result === "Baik" ? t("common.good") : t("common.poor")}
          </Badge>
        ),
      },
      {
        id: "prob",
        header: t("dashboard.historyColProb"),
        cell: ({ row }) => (
          <span className="font-data text-muted">
            {formatPercent(row.original.ml_probability_poor, 1)}
          </span>
        ),
      },
      {
        id: "actions",
        header: t("common.actions"),
        cell: ({ row }) => (
          <Button
            variant="ghost"
            size="sm"
            aria-label={`${t("common.delete")} ${row.original.user_full_name}`}
            onClick={() => setDeleteTarget(row.original)}
            className="text-poor-text hover:bg-poor-bg/60"
          >
            <Trash size={14} aria-hidden="true" />
            <span>{t("common.delete")}</span>
          </Button>
        ),
      },
    ],
    [t, i18n.language]
  );

  const table = useReactTable({
    data: data?.items ?? [],
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  const startRow = data && data.total > 0 ? (data.page - 1) * data.page_size + 1 : 0;
  const endRow = data ? Math.min(data.page * data.page_size, data.total) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-hairline pb-5">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-ink">
            {t("admin.assessmentsTitle")}
          </h1>
          <p className="text-sm text-muted">{t("admin.assessmentsSubtitle")}</p>
        </div>
        <Button
          variant="outline"
          onClick={() => void handleExport()}
          disabled={exporting || !data || data.total === 0}
        >
          <DownloadSimple size={16} aria-hidden="true" />
          {exporting ? t("common.exporting") : t("common.exportCsv")}
        </Button>
      </div>

      <Panel>
        <PanelContent className="flex flex-wrap items-center gap-3">
          <div className="min-w-[220px] flex-1">
            <Input
              type="search"
              placeholder={t("admin.searchAssessments")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select
            aria-label={t("admin.academicYear")}
            value={academicYear}
            onChange={(e) => {
              setAcademicYear(e.target.value);
              if (!e.target.value) setSemester("");
              setPage(1);
            }}
            className="w-40"
          >
            <option value="">{t("admin.modeAll")}</option>
            {ACADEMIC_YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </Select>
          <Select
            aria-label={t("admin.semester")}
            value={semester}
            onChange={(e) => {
              setSemester(e.target.value as "" | "Ganjil" | "Genap");
              setPage(1);
            }}
            disabled={!academicYear}
            className="w-40"
          >
            <option value="">{t("common.all")}</option>
            <option value="Ganjil">{t("admin.semesterOdd")}</option>
            <option value="Genap">{t("admin.semesterEven")}</option>
          </Select>
        </PanelContent>
      </Panel>

      {isLoading ? (
        <Skeleton className="h-80 w-full" />
      ) : isError || !data ? (
        <ErrorState
          title="Could not load assessments"
          description={error instanceof Error ? error.message : "Backend unavailable."}
          retryLabel={t("common.retry")}
          onRetry={() => void refetch()}
        />
      ) : data.items.length === 0 ? (
        <EmptyState
          title={t("common.noData")}
          description={t("admin.emptyAnalyticsDesc")}
        />
      ) : (
        <Panel>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-hairline bg-subtle text-muted">
                {table.getHeaderGroups().map((hg) => (
                  <tr key={hg.id}>
                    {hg.headers.map((header) => (
                      <th key={header.id} className="px-4 py-3 font-medium whitespace-nowrap">
                        {flexRender(header.column.columnDef.header, header.getContext())}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody className="divide-y divide-hairline">
                {table.getRowModel().rows.map((row) => (
                  <tr key={row.id} className="hover:bg-subtle/40">
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-4 py-3">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline px-4 py-3 text-xs text-muted">
            <span className="font-data">
              {t("common.showingRange", {
                start: startRow,
                end: endRow,
                total: data.total,
              })}
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
              >
                {t("common.previous")}
              </Button>
              <span className="font-data px-2 text-ink">
                {t("common.pageOf", { page: data.page, total: data.total_pages })}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.min(data.total_pages, p + 1))}
                disabled={page >= data.total_pages}
              >
                {t("common.next")}
              </Button>
            </div>
          </div>
        </Panel>
      )}

      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={t("admin.deleteAssessmentTitle")}
        description={t("admin.deleteAssessmentDesc", {
          name: deleteTarget?.user_full_name ?? "",
        })}
        closeLabel={t("common.close")}
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              {t("common.cancel")}
            </Button>
            <Button
              variant="destructive"
              disabled={deleteMutation.isPending}
              onClick={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
            >
              {t("common.delete")}
            </Button>
          </>
        }
      />
    </div>
  );
}
