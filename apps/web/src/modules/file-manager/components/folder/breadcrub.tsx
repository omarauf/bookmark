import { useQuery } from "@tanstack/react-query";
import { Link, useSearch } from "@tanstack/react-router";
import { Fragment } from "react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { orpc } from "@/integrations/orpc";

export function FolderBreadcrumb() {
  const folderId = useSearch({ from: "/_authenticated/file-manager/", select: (s) => s.folderId });

  const query = useQuery(
    orpc.folder.breadcrumb.queryOptions({
      input: { folderId: folderId || "" },
      enabled: !!folderId,
    }),
  );

  const breadcrumbs = query.data ?? [];

  return (
    <Breadcrumb className="border-border border-b p-3">
      <BreadcrumbList className="flex-nowrap overflow-x-auto whitespace-nowrap">
        <BreadcrumbItem>
          <BreadcrumbLink render={<Link to="/" />}>Home</BreadcrumbLink>
        </BreadcrumbItem>
        {breadcrumbs.map(({ label, value }, index) => (
          <Fragment key={value}>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              {index === breadcrumbs.length - 1 ? (
                <BreadcrumbPage>{label}</BreadcrumbPage>
              ) : (
                <BreadcrumbLink
                  render={<Link to="/file-manager" search={{ folderId: value || undefined }} />}
                >
                  {label}
                </BreadcrumbLink>
              )}
            </BreadcrumbItem>
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
