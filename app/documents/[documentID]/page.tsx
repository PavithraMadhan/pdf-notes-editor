
import { Suspense } from "react";
import DocumentWorkspace from "@/components/workspace/DocumentWorkspace";

interface DocumentPageProps {
  params: Promise<{
    documentID: string;
  }>;
}

async function DocumentContent({ params }: DocumentPageProps) {
  const { documentID } = await params;

  return <DocumentWorkspace documentId={documentID} />;
}

export default function DocumentPage({ params }: DocumentPageProps) {
  return (
    <Suspense fallback={<div>Loading document...</div>}>
      <DocumentContent params={params} />
    </Suspense>
  );
}
