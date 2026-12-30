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
import { Trash } from "@phosphor-icons/react";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Input } from "@/components/ui/Input";
import { Panel, PanelContent } from "@/components/ui/Panel";
import { Select } from "@/components/ui/Select";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/DataState";
import { FIK_PROGRAMS, getCohortYearOptions } from "@/lib/utils";
import type { AdminUserRow } from "@/types/api";

const COHORT_YEARS = getCohortYearOptions();

export function AdminUsersPage() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [programStudi, setProgramStudi] = useState("");
  const [angkatan, setAngkatan] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<AdminUserRow | null>(null);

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
    search: debouncedSearch || undefined,
    program_studi: programStudi || undefined,
    angkatan: angkatan || undefined,
  };

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["admin-users", queryParams],
    queryFn: () => api.getAdminUsers(queryParams),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.deleteAdminUser(id),
    onSuccess: () => {
      toast.success(t("admin.deletedSuccess"));
      setDeleteTarget(null);
      void queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-analytics"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-assessments"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const columns = useMemo<ColumnDef<AdminUserRow>[]>(
    () => [
      {
        id: "identity",
        header: t("admin.colStudent"),
        cell: ({ row }) => (
          <div className="min-w-[180px]">
            <p className="font-medium text-ink">{row.original.full_name}</p>
            <p className="text-[11px] text-muted">{row.original.email}</p>
          </div>
        ),
      },
      {
        id: "nim",
        header: t("admin.colNim"),
        cell: ({ row }) => (
          <span className="font-data text-muted">{row.original.nim || "-"}</span>
        ),
      },
      {
        id: "program",
        header: t("admin.colProgram"),
        cell: ({ row }) => (
          <span className="text-ink">{row.original.program_studi || "-"}</span>
        ),
      },
      {
        id: "angkatan",
        header: t("admin.colCohort"),
        cell: ({ row }) => (
          <span className="font-data text-muted">{row.original.angkatan || "-"}</span>
        ),
      },
      {
        id: "count",
        header: t("admin.colCount"),
        cell: ({ row }) => (
          <span className="font-data font-medium text-ink">
            {row.original.assessment_count}
          </span>
        ),
      },
      {
        id: "latest",
        header: t("admin.colLatest"),
        cell: ({ row }) =>
          row.original.latest_result ? (
            <Badge variant={row.original.latest_result === "Baik" ? "good" : "poor"}>
              <span className="font-data">{row.original.latest_psqi_score}</span>
              {row.original.latest_result === "Baik"
                ? t("common.good")
                : t("common.poor")}
            </Badge>
          ) : (
            <span className="text-muted">-</span>
          ),
      },
      {
        id: "actions",
        header: t("common.actions"),
        cell: ({ row }) => (
          <Button
            variant="ghost"
            size="sm"
            aria-label={`${t("common.delete")} ${row.original.full_name}`}
            onClick={() => setDeleteTarget(row.original)}
            className="text-poor-text hover:bg-poor-bg/60"
          >
            <Trash size={14} aria-hidden="true" />
            <span>{t("common.delete")}</span>
          </Button>
        ),
      },
    ],
    [t]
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
      <div className="space-y-1 border-b border-hairline pb-5">
        <h1 className="text-2xl font-bold tracking-tight text-ink">
          {t("admin.usersTitle")}
        </h1>
        <p className="text-sm text-muted">{t("admin.usersSubtitle")}</p>
      </div>

      <Panel>
        <PanelContent className="flex flex-wrap items-center gap-3">
          <div className="min-w-[220px] flex-1">
            <Input
              type="search"
              placeholder={t("admin.searchUsers")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select
            aria-label={t("admin.colProgram")}
            value={programStudi}
            onChange={(e) => {
              setProgramStudi(e.target.value);
              setPage(1);
            }}
            className="w-48"
          >
            <option value="">{t("common.all")}</option>
            {FIK_PROGRAMS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </Select>
          <Select
            aria-label={t("admin.colCohort")}
            value={angkatan}
            onChange={(e) => {
              setAngkatan(e.target.value);
              setPage(1);
            }}
            className="w-36"
          >
            <option value="">{t("common.all")}</option>
            {COHORT_YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </Select>
        </PanelContent>
      </Panel>

      {isLoading ? (
        <Skeleton className="h-80 w-full" />
      ) : isError || !data ? (
        <ErrorState
          title="Could not load student directory"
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
        title={t("admin.deleteUserTitle")}
        description={t("admin.deleteUserDesc", {
          name: deleteTarget?.full_name ?? "",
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
