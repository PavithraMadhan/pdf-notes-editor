
"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { useEffect, useMemo, useRef, useState } from "react";
import React from "react";
import { jsPDF } from "jspdf";

import {
  Box,
  Card,
  CardContent,
  CircularProgress,
  Typography,
  Button,
  TextField,
  Alert,
  Snackbar,
} from "@mui/material";

import { db } from "@/lib/db";

import {
  getCanvasItems,
  updateCanvasItemPosition,
  createCanvasText,
  getCanvasTexts,
  updateCanvasText,
  updateCanvasTextPosition,
  deleteCanvasText,
  createCanvasConnection,
  getCanvasConnections,
  deleteCanvasConnection,
} from "@/lib/storage/canvasStorage";

interface ResearchCanvasProps {
  workspaceId: string;
}

interface DragState {
  itemId: string;
  offsetX: number;
  offsetY: number;
  x: number;
  y: number;
}

interface CanvasPosition {
  x: number;
  y: number;
}

interface CanvasNodeAnchor {
  x: number;
  y: number;
  width: number;
  height: number;
}

const CARD_WIDTH = 280;
const TEXT_WIDTH = 240;

const CanvasImagePreview = React.memo(function CanvasImagePreview({
  image,
}: {
  image: Blob;
}) {
  const imageUrl = useMemo(
    () => URL.createObjectURL(image),
    [image]
  );

  useEffect(() => {
    return () => URL.revokeObjectURL(imageUrl);
  }, [imageUrl]);

  return (
    <Box
      component="img"
      src={imageUrl}
      alt="Canvas image snippet"
      sx={{
        width: "100%",
        maxHeight: "14rem",
        objectFit: "contain",
        borderRadius: "0.5rem",
        backgroundColor: "action.hover",
      }}
    />
  );
});

interface CanvasCardProps {
  item: {
    id: string;
    type: string;
    title: string;
    content: string;
    pageNumber: number | null | undefined;
    image: Blob | null;
  };
  x: number;
  y: number;
  isDragging: boolean;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onDragStart: (
    event: React.PointerEvent<HTMLDivElement>,
    itemId: string,
    x: number,
    y: number
  ) => void;
  onDragMove: (event: React.PointerEvent<HTMLDivElement>) => void;
  onDragEnd: () => void;
}

interface CanvasTextCardProps {
  item: {
    id: string;
    content: string;
  };
  x: number;
  y: number;
  isDragging: boolean;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onUpdate: (id: string, content: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onDragStart: (
    event: React.PointerEvent<HTMLDivElement>,
    itemId: string,
    x: number,
    y: number
  ) => void;
  onDragMove: (event: React.PointerEvent<HTMLDivElement>) => void;
  onDragEnd: () => void;
}

const CanvasTextCard = React.memo(function CanvasTextCard({
  item,
  x,
  y,
  isDragging,
  isSelected,
  onSelect,
  onUpdate,
  onDelete,
  onDragStart,
  onDragMove,
  onDragEnd,
}: CanvasTextCardProps) {
  const [content, setContent] = useState(item.content);
  const [editing, setEditing] = useState(false);

  return (
    <Card
      variant="outlined"
      data-canvas-node-id={item.id}
      onClick={() => onSelect(item.id)}
      onPointerMove={onDragMove}
      onPointerUp={onDragEnd}
      onPointerCancel={onDragEnd}
      sx={{
        position: "absolute",
        left: `${x}px`,
        top: `${y}px`,
        width: `${TEXT_WIDTH}px`,
        p: "1rem",
        zIndex: isDragging ? 3 : 1,
        boxShadow: isDragging ? 4 : 1,
        backgroundColor: "background.paper",
        border: isSelected ? "2px solid" : undefined,
        borderColor: isSelected ? "primary.main" : undefined,
        userSelect: "none",
      }}
    >
      <Box
        onPointerDown={(event) => {
          if (!editing) {
            onDragStart(event, item.id, x, y);
          }
        }}
        sx={{
          display: "flex",
          alignItems: "center",
          mb: "0.75rem",
          cursor: editing ? "default" : "grab",
          touchAction: "none",
          borderBottom: "1px solid",
          borderColor: "divider",
          pb: "0.5rem",
        }}
      >
        <Typography
          variant="caption"
          sx={{ fontWeight: 700, color: "text.secondary" }}
        >
          TEXT
        </Typography>
      </Box>

      {editing ? (
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: "0.75rem",
          }}
        >
          <TextField
            multiline
            minRows={3}
            value={content}
            onChange={(event) => setContent(event.target.value)}
            fullWidth
            size="small"
          />

          <Box sx={{ display: "flex", gap: "0.5rem" }}>
            <Button
              size="small"
              onClick={async (event) => {
                event.stopPropagation();
                await onUpdate(item.id, content);
                setEditing(false);
              }}
            >
              Save
            </Button>

            <Button
              size="small"
              color="inherit"
              onClick={(event) => {
                event.stopPropagation();
                setContent(item.content);
                setEditing(false);
              }}
            >
              Cancel
            </Button>
          </Box>
        </Box>
      ) : (
        <>
          <Typography
            variant="body2"
            sx={{
              whiteSpace: "pre-wrap",
              overflowWrap: "anywhere",
            }}
          >
            {item.content}
          </Typography>

          <Box sx={{ display: "flex", gap: "0.5rem", mt: "1rem" }}>
            <Button
              size="small"
              onClick={(event) => {
                event.stopPropagation();
                setContent(item.content);
                setEditing(true);
              }}
            >
              Edit
            </Button>

            <Button
              size="small"
              color="error"
              onClick={(event) => {
                event.stopPropagation();
                void onDelete(item.id);
              }}
            >
              Delete
            </Button>
          </Box>
        </>
      )}
    </Card>
  );
});

const CanvasCard = React.memo(function CanvasCard({
  item,
  x,
  y,
  isDragging,
  isSelected,
  onSelect,
  onDragStart,
  onDragMove,
  onDragEnd,
}: CanvasCardProps) {
  return (
    <Card
      variant="outlined"
      data-canvas-node-id={item.id}
      onClick={() => onSelect(item.id)}
      onPointerMove={onDragMove}
      onPointerUp={onDragEnd}
      onPointerCancel={onDragEnd}
      sx={{
        position: "absolute",
        left: `${x}px`,
        top: `${y}px`,
        width: `${CARD_WIDTH}px`,
        cursor: isDragging ? "grabbing" : "default",
        zIndex: isDragging ? 2 : 1,
        boxShadow: isDragging ? 4 : 1,
        border: isSelected ? "2px solid" : undefined,
        borderColor: isSelected ? "primary.main" : undefined,
        userSelect: "none",
      }}
    >
      <Box
        onPointerDown={(event) =>
          onDragStart(event, item.id, x, y)
        }
        sx={{
          px: "1rem",
          py: "0.75rem",
          backgroundColor: "action.selected",
          cursor: "grab",
          touchAction: "none",
          borderBottom: "1px solid",
          borderColor: "divider",
          "&:active": { cursor: "grabbing" },
        }}
      >
        <Typography
          variant="overline"
          sx={{ color: "primary.main", fontWeight: 700 }}
        >
          {item.title}
        </Typography>
      </Box>

      <CardContent
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: "0.75rem",
        }}
      >
        {item.type === "imageSnippet" && item.image && (
          <CanvasImagePreview image={item.image} />
        )}

        <Typography
          variant="body2"
          sx={{
            whiteSpace: "pre-wrap",
            overflowWrap: "anywhere",
          }}
        >
          {item.content}
        </Typography>

        {item.pageNumber !== null &&
          item.pageNumber !== undefined && (
            <Typography
              variant="caption"
              sx={{ color: "text.secondary" }}
            >
              Page {item.pageNumber}
            </Typography>
          )}
      </CardContent>
    </Card>
  );
});

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Unable to read image."));
      }
    };

    reader.onerror = () => reject(reader.error);

    reader.readAsDataURL(blob);
  });
}

function getArrowEndpoints(
  source: CanvasNodeAnchor,
  target: CanvasNodeAnchor
) {
  const padding = 16;

  const sourceCenter = {
    x: source.x + source.width / 2,
    y: source.y + source.height / 2,
  };

  const targetCenter = {
    x: target.x + target.width / 2,
    y: target.y + target.height / 2,
  };

  const dx = targetCenter.x - sourceCenter.x;
  const dy = targetCenter.y - sourceCenter.y;

  if (dx === 0 && dy === 0) {
    return {
      x1: sourceCenter.x,
      y1: sourceCenter.y,
      x2: targetCenter.x,
      y2: targetCenter.y,
    };
  }

  const sourceScale =
    1 /
    Math.max(
      Math.abs(dx) / (source.width / 2),
      Math.abs(dy) / (source.height / 2)
    );

  const paddedWidth = target.width + padding * 2;
  const paddedHeight = target.height + padding * 2;

  const targetScale =
    1 /
    Math.max(
      Math.abs(dx) / (paddedWidth / 2),
      Math.abs(dy) / (paddedHeight / 2)
    );

  return {
    x1: sourceCenter.x + dx * sourceScale,
    y1: sourceCenter.y + dy * sourceScale,
    x2: targetCenter.x - dx * targetScale,
    y2: targetCenter.y - dy * targetScale,
  };
}

export default function ResearchCanvas({
  workspaceId,
}: ResearchCanvasProps) {
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarOpen, setSnackbarOpen] = useState(false);

  const showSnackbar = (message: string) => {
    setSnackbarMessage(message);
    setSnackbarOpen(true);
  };
  const canvasRef = useRef<HTMLDivElement>(null);
  const canvasPlaneRef = useRef<HTMLDivElement>(null);

  const [nodeAnchors, setNodeAnchors] = useState<
    Record<string, CanvasNodeAnchor>
  >({});

  const [dragState, setDragState] = useState<DragState | null>(null);
  const [textDragState, setTextDragState] =
    useState<DragState | null>(null);

  const [savedPositionOverrides, setSavedPositionOverrides] =
    useState<Record<string, CanvasPosition>>({});

  const [savedTextPositionOverrides, setSavedTextPositionOverrides] =
    useState<Record<string, CanvasPosition>>({});

  const [isConnecting, setIsConnecting] = useState(false);

  const [selectedConnectionSource, setSelectedConnectionSource] =
    useState<string | null>(null);

  const [selectedConnectionId, setSelectedConnectionId] =
    useState<string | null>(null);

  const canvasItems = useLiveQuery(
    () => getCanvasItems(workspaceId),
    [workspaceId]
  );

  const canvasTexts = useLiveQuery(
    () => getCanvasTexts(workspaceId),
    [workspaceId]
  );

  const canvasConnections = useLiveQuery(
    () => getCanvasConnections(workspaceId),
    [workspaceId]
  );

  const canvasContent = useLiveQuery(
    async () => {
      if (!canvasItems) return [];

      return Promise.all(
        canvasItems.map(async (item) => {
          switch (item.type) {
            case "excerpt": {
              const data = await db.excerpts.get(item.referenceId);

              return {
                ...item,
                title: "Excerpt",
                content: data?.selectedText ?? "Excerpt not found",
                pageNumber: data?.pageNumber,
                image: null,
              };
            }

            case "highlight": {
              const data = await db.highlights.get(item.referenceId);

              return {
                ...item,
                title: "Highlight",
                content: data?.selectedText ?? "Highlight not found",
                pageNumber: data?.pageNumber,
                image: null,
              };
            }

            case "note": {
              const data = await db.notes.get(item.referenceId);

              return {
                ...item,
                title: data?.title ?? "Note",
                content: data?.content ?? "Note not found",
                pageNumber: null,
                image: null,
              };
            }

            case "imageSnippet": {
              const data = await db.imageSnippets.get(item.referenceId);

              return {
                ...item,
                title: "Image snippet",
                content: data?.documentName ?? "Image not found",
                pageNumber: data?.pageNumber,
                image: data?.image ?? null,
              };
            }

            case "document": {
              const data = await db.documents.get(item.referenceId);

              return {
                ...item,
                title: "Document",
                content: data?.name ?? "Document not found",
                pageNumber: null,
                image: null,
              };
            }
          }
        })
      );
    },
    [canvasItems]
  );

  // Measure rendered node positions outside React render.
  // requestAnimationFrame ensures measurements happen after DOM updates.
  useEffect(() => {
    const canvas = canvasPlaneRef.current;
    if (!canvas) return;

    let animationFrame = 0;

    const measureNodes = () => {
      const canvasRect = canvas.getBoundingClientRect();
      const anchors: Record<string, CanvasNodeAnchor> = {};

      canvas
        .querySelectorAll<HTMLElement>("[data-canvas-node-id]")
        .forEach((node) => {
          const id = node.dataset.canvasNodeId;
          if (!id) return;

          const rect = node.getBoundingClientRect();

          anchors[id] = {
            x: rect.left - canvasRect.left,
            y: rect.top - canvasRect.top,
            width: rect.width,
            height: rect.height,
          };
        });

      setNodeAnchors((previous) => {
        const previousKeys = Object.keys(previous);
        const nextKeys = Object.keys(anchors);

        const unchanged =
          previousKeys.length === nextKeys.length &&
          nextKeys.every((key) => {
            const oldAnchor = previous[key];
            const newAnchor = anchors[key];

            return (
              oldAnchor &&
              oldAnchor.x === newAnchor.x &&
              oldAnchor.y === newAnchor.y &&
              oldAnchor.width === newAnchor.width &&
              oldAnchor.height === newAnchor.height
            );
          });

        return unchanged ? previous : anchors;
      });
    };

    const scheduleMeasurement = () => {
      cancelAnimationFrame(animationFrame);
      animationFrame = requestAnimationFrame(measureNodes);
    };

    scheduleMeasurement();

    const observer = new ResizeObserver(scheduleMeasurement);

    canvas
      .querySelectorAll<HTMLElement>("[data-canvas-node-id]")
      .forEach((node) => observer.observe(node));

    return () => {
      cancelAnimationFrame(animationFrame);
      observer.disconnect();
    };
  }, [
    canvasContent,
    canvasTexts,
    dragState,
    textDragState,
    savedPositionOverrides,
    savedTextPositionOverrides,
  ]);

  const getPosition = (
    item: NonNullable<typeof canvasItems>[number],
    index: number
  ): CanvasPosition => {
    if (item.positionX !== 0 || item.positionY !== 0) {
      return {
        x: item.positionX,
        y: item.positionY,
      };
    }

    return {
      x: 24 + (index % 3) * 320,
      y: 24 + Math.floor(index / 3) * 300,
    };
  };

  const getCardPosition = (
    item: NonNullable<typeof canvasContent>[number],
    index: number
  ): CanvasPosition => {
    const savedPosition = getPosition(item, index);

    if (dragState?.itemId === item.id) {
      return { x: dragState.x, y: dragState.y };
    }

    return savedPositionOverrides[item.id] ?? savedPosition;
  };

  const getTextPosition = (
    item: NonNullable<typeof canvasTexts>[number],
    index: number
  ): CanvasPosition => {
    const offset = index + (canvasContent?.length ?? 0);

    const fallback = {
      x: 24 + (offset % 3) * 320,
      y: 24 + Math.floor(offset / 3) * 300,
    };

    const savedPosition =
      item.positionX !== 0 || item.positionY !== 0
        ? { x: item.positionX, y: item.positionY }
        : fallback;

    if (textDragState?.itemId === item.id) {
      return { x: textDragState.x, y: textDragState.y };
    }

    return savedTextPositionOverrides[item.id] ?? savedPosition;
  };

  const handleDragStart = (
    event: React.PointerEvent<HTMLDivElement>,
    itemId: string,
    x: number,
    y: number
  ) => {
    if (!canvasRef.current) return;

    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);

    const canvasRect = canvasRef.current.getBoundingClientRect();

    setDragState({
      itemId,
      offsetX:
        event.clientX -
        canvasRect.left +
        canvasRef.current.scrollLeft -
        x,
      offsetY:
        event.clientY -
        canvasRect.top +
        canvasRef.current.scrollTop -
        y,
      x,
      y,
    });
  };

  const handleDragMove = (
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    if (!dragState || !canvasRef.current) return;

    const canvasRect = canvasRef.current.getBoundingClientRect();

    const x = Math.max(
      0,
      event.clientX -
      canvasRect.left +
      canvasRef.current.scrollLeft -
      dragState.offsetX
    );

    const y = Math.max(
      0,
      event.clientY -
      canvasRect.top +
      canvasRef.current.scrollTop -
      dragState.offsetY
    );

    setDragState((previous) =>
      previous ? { ...previous, x, y } : null
    );
  };

  const handleDragEnd = async () => {
    if (!dragState) return;

    const { itemId, x, y } = dragState;

    setSavedPositionOverrides((previous) => ({
      ...previous,
      [itemId]: { x, y },
    }));

    setDragState(null);

    try {
      await updateCanvasItemPosition(itemId, x, y);

      setSavedPositionOverrides((previous) => {
        const next = { ...previous };
        delete next[itemId];
        return next;
      });
    } catch (error) {
      console.error("Failed to save canvas position:", error);

      setSavedPositionOverrides((previous) => {
        const next = { ...previous };
        delete next[itemId];
        return next;
      });
    }
  };

  const handleTextDragStart = (
    event: React.PointerEvent<HTMLDivElement>,
    itemId: string,
    x: number,
    y: number
  ) => {
    if (!canvasRef.current) return;

    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);

    const canvasRect = canvasRef.current.getBoundingClientRect();

    setTextDragState({
      itemId,
      offsetX:
        event.clientX -
        canvasRect.left +
        canvasRef.current.scrollLeft -
        x,
      offsetY:
        event.clientY -
        canvasRect.top +
        canvasRef.current.scrollTop -
        y,
      x,
      y,
    });
  };

  const handleTextDragMove = (
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    if (!textDragState || !canvasRef.current) return;

    const canvasRect = canvasRef.current.getBoundingClientRect();

    const x = Math.max(
      0,
      event.clientX -
      canvasRect.left +
      canvasRef.current.scrollLeft -
      textDragState.offsetX
    );

    const y = Math.max(
      0,
      event.clientY -
      canvasRect.top +
      canvasRef.current.scrollTop -
      textDragState.offsetY
    );

    setTextDragState((previous) =>
      previous ? { ...previous, x, y } : null
    );
  };

  const handleTextDragEnd = async () => {
    if (!textDragState) return;

    const { itemId, x, y } = textDragState;

    setSavedTextPositionOverrides((previous) => ({
      ...previous,
      [itemId]: { x, y },
    }));

    setTextDragState(null);

    try {
      await updateCanvasTextPosition(itemId, x, y);

      setSavedTextPositionOverrides((previous) => {
        const next = { ...previous };
        delete next[itemId];
        return next;
      });
    } catch (error) {
      console.error("Failed to update text position:", error);

      setSavedTextPositionOverrides((previous) => {
        const next = { ...previous };
        delete next[itemId];
        return next;
      });
    }
  };

  const handleAddText = async () => {
    try {
      const index =
        (canvasItems?.length ?? 0) + (canvasTexts?.length ?? 0);

      const x = 24 + (index % 3) * 320;
      const y = 24 + Math.floor(index / 3) * 300;

      await createCanvasText(
        workspaceId,
        "Write something...",
        x,
        y
      );
    } catch (error) {
      console.error("Failed to create canvas text:", error);
    }
  };

  const handleUpdateText = async (
    id: string,
    content: string
  ) => {
    try {
      await updateCanvasText(id, content);
    } catch (error) {
      console.error("Failed to update canvas text:", error);
    }
  };

  const handleDeleteText = async (id: string) => {
    try {
      await deleteCanvasText(id);

      if (selectedConnectionSource === id) {
        setSelectedConnectionSource(null);
      }
    } catch (error) {
      console.error("Failed to delete canvas text:", error);
    }
  };

  const handleNodeSelect = async (id: string) => {
    if (!isConnecting) return;

    if (!selectedConnectionSource) {
      setSelectedConnectionSource(id);
      return;
    }

    if (selectedConnectionSource === id) {
      setSelectedConnectionSource(null);
      return;
    }

    const alreadyConnected = canvasConnections?.some(
      (connection) =>
        connection.sourceId === selectedConnectionSource &&
        connection.targetId === id
    );

    if (alreadyConnected) {
      showSnackbar("These items are already connected.");
      setSelectedConnectionSource(null);
      return;
    }

    try {
      await createCanvasConnection(
        workspaceId,
        selectedConnectionSource,
        id
      );

      setSelectedConnectionSource(null);
      setIsConnecting(false);
    } catch (error) {
      const message =
        error instanceof Error ? error.message.toLowerCase() : "";

      if (
        message.includes("already") ||
        message.includes("duplicate")
      ) {
        showSnackbar("These items are already connected.");
        setSelectedConnectionSource(null);
        return;
      }

      console.error("Failed to create canvas arrow:", error);
      showSnackbar("Couldn't create the connection. Please try again.");
    }
  };

  const handleToggleConnect = () => {
    setIsConnecting((previous) => !previous);
    setSelectedConnectionSource(null);
  };

  const handleDeleteConnection = async () => {
    if (!selectedConnectionId) return;

    try {
      await deleteCanvasConnection(selectedConnectionId);
      setSelectedConnectionId(null);
    } catch (error) {
      console.error("Failed to delete canvas arrow:", error);
    }
  };

  const handleExportPdf = async () => {
    if (!canvasContent || !canvasTexts || !canvasConnections) return;

    try {
      const cardPositions = canvasContent.map((item, index) => ({
        item,
        position: getCardPosition(item, index),
      }));

      const textPositions = canvasTexts.map((item, index) => ({
        item,
        position: getTextPosition(item, index),
      }));

      const maxX = Math.max(
        1100,
        ...cardPositions.map(
          ({ position }) => position.x + CARD_WIDTH + 40
        ),
        ...textPositions.map(
          ({ position }) => position.x + TEXT_WIDTH + 40
        )
      );

      const maxY = Math.max(
        700,
        ...cardPositions.map(({ position }) => position.y + 500),
        ...textPositions.map(({ position }) => position.y + 500)
      );

      const pageWidth = maxX;
      const pageHeight = maxY + 200;

      const pdf = new jsPDF({
        orientation: "landscape",
        unit: "pt",
        format: [pageWidth, pageHeight],
      });

      pdf.setFillColor(248, 248, 248);
      pdf.rect(0, 0, pageWidth, pageHeight, "F");

      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(20);
      pdf.setTextColor(35, 35, 35);
      pdf.text("Research Canvas", 24, 30);

      // Draw arrows behind the cards using the same measured anchors.
      for (const connection of canvasConnections) {
        const source = nodeAnchors[connection.sourceId];
        const target = nodeAnchors[connection.targetId];

        if (!source || !target) continue;

        const points = getArrowEndpoints(source, target);

        pdf.setDrawColor(75, 85, 99);
        pdf.setFillColor(75, 85, 99);
        pdf.setLineWidth(2);

        pdf.line(
          points.x1,
          points.y1,
          points.x2,
          points.y2
        );

        const angle = Math.atan2(
          points.y2 - points.y1,
          points.x2 - points.x1
        );

        const arrowLength = 12;
        const arrowAngle = Math.PI / 6;

        const leftX =
          points.x2 -
          arrowLength * Math.cos(angle - arrowAngle);

        const leftY =
          points.y2 -
          arrowLength * Math.sin(angle - arrowAngle);

        const rightX =
          points.x2 -
          arrowLength * Math.cos(angle + arrowAngle);

        const rightY =
          points.y2 -
          arrowLength * Math.sin(angle + arrowAngle);

        pdf.triangle(
          points.x2,
          points.y2,
          leftX,
          leftY,
          rightX,
          rightY,
          "F"
        );
      }

      // Draw research cards.
      for (const { item, position } of cardPositions) {
        const x = position.x;
        const y = position.y;

        pdf.setFillColor(255, 255, 255);
        pdf.setDrawColor(190, 190, 190);
        pdf.roundedRect(x, y, CARD_WIDTH, 180, 8, 8, "FD");

        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(11);
        pdf.setTextColor(65, 65, 65);

        pdf.text(item.title, x + 12, y + 22);

        let contentY = y + 48;

        if (item.image) {
          try {
            const imageData = await blobToDataUrl(item.image);

            const format = item.image.type.includes("jpeg")
              ? "JPEG"
              : "PNG";

            pdf.addImage(
              imageData,
              format,
              x + 12,
              contentY,
              CARD_WIDTH - 24,
              110
            );

            contentY += 124;
          } catch (error) {
            console.error("Could not export canvas image:", error);
          }
        }

        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(10);
        pdf.setTextColor(55, 55, 55);

        const lines = pdf.splitTextToSize(
          item.content,
          CARD_WIDTH - 24
        );

        pdf.text(lines, x + 12, contentY);

        if (
          item.pageNumber !== null &&
          item.pageNumber !== undefined
        ) {
          pdf.setFontSize(8);
          pdf.setTextColor(110, 110, 110);

          pdf.text(
            `Page ${item.pageNumber}`,
            x + 12,
            contentY + lines.length * 13 + 8
          );
        }
      }

      // Draw free-text boxes.
      for (const { item, position } of textPositions) {
        const lines = pdf.splitTextToSize(
          item.content,
          TEXT_WIDTH - 24
        );

        const height = Math.max(
          85,
          45 + lines.length * 13
        );

        pdf.setFillColor(255, 255, 255);
        pdf.setDrawColor(170, 170, 170);

        pdf.roundedRect(
          position.x,
          position.y,
          TEXT_WIDTH,
          height,
          8,
          8,
          "FD"
        );

        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(11);
        pdf.setTextColor(45, 45, 45);

        pdf.text(lines, position.x + 12, position.y + 28);
      }

      pdf.save(`research-canvas-${workspaceId}.pdf`);
    } catch (error) {
      console.error("Failed to export research canvas:", error);
    }
  };

  if (
    canvasItems === undefined ||
    canvasTexts === undefined ||
    canvasConnections === undefined ||
    canvasContent === undefined
  ) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          py: "3rem",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  const canvasWidth = Math.max(
    1100,
    ...canvasContent.map((item, index) => {
      const position = getCardPosition(item, index);
      return position.x + CARD_WIDTH + 100;
    }),
    ...canvasTexts.map((item, index) => {
      const position = getTextPosition(item, index);
      return position.x + TEXT_WIDTH + 100;
    })
  );

  const canvasHeight = Math.max(
    700,
    ...canvasContent.map((item, index) => {
      const position = getCardPosition(item, index);
      return position.y + 400;
    }),
    ...canvasTexts.map((item, index) => {
      const position = getTextPosition(item, index);
      return position.y + 400;
    })
  );

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      <Box>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          Research Canvas
        </Typography>

        <Typography variant="body2" sx={{ color: "text.secondary" }}>
          Arrange your research, add your own thoughts, and connect related ideas.
        </Typography>
      </Box>

      <Box sx={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
        <Button
          variant="contained"
          onClick={handleAddText}
          sx={{ textTransform: "none" }}
        >
          Add Text
        </Button>

        <Button
          variant={isConnecting ? "contained" : "outlined"}
          color={isConnecting ? "success" : "primary"}
          onClick={handleToggleConnect}
          sx={{ textTransform: "none" }}
        >
          {isConnecting ? "Cancel Connecting" : "Connect Items"}
        </Button>

        <Button
          variant="outlined"
          color="error"
          onClick={handleDeleteConnection}
          disabled={!selectedConnectionId}
          sx={{ textTransform: "none" }}
        >
          Delete Arrow
        </Button>

        <Button
          variant="outlined"
          onClick={handleExportPdf}
          disabled={
            canvasContent.length === 0 && canvasTexts.length === 0
          }
          sx={{ textTransform: "none" }}
        >
          Download as PDF
        </Button>
      </Box>

      {isConnecting && (
        <Typography variant="body2" sx={{ color: "success.main" }}>
          {selectedConnectionSource
            ? "Now select the destination item for your arrow."
            : "Select the first item you want to connect."}
        </Typography>
      )}

      {selectedConnectionId && (
        <Typography variant="body2" sx={{ color: "primary.main" }}>
          Arrow selected. Use Delete Arrow to remove this connection.
        </Typography>
      )}

      <Card variant="outlined">
        <CardContent sx={{ p: "0 !important" }}>
          {canvasContent.length === 0 && canvasTexts.length === 0 ? (
            <Box
              sx={{
                minHeight: "25rem",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.75rem",
                p: "1.5rem",
              }}
            >
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Your canvas is empty
              </Typography>

              <Typography
                variant="body2"
                sx={{
                  color: "text.secondary",
                  textAlign: "center",
                }}
              >
                Add text boxes or add research items from Collections.
              </Typography>
            </Box>
          ) : (
            <Box
              ref={canvasRef}
              sx={{
                width: "100%",
                height: "70vh",
                minHeight: "35rem",
                overflow: "auto",
                backgroundColor: "action.hover",
                position: "relative",
              }}
            >
              <Box
                ref={canvasPlaneRef}
                sx={{
                  position: "relative",
                  width: `${canvasWidth}px`,
                  height: `${canvasHeight}px`,
                  backgroundImage:
                    "radial-gradient(circle, #bdbdbd 1px, transparent 1px)",
                  backgroundSize: "24px 24px",
                }}
              >
                {/* Arrow layer */}
                <svg
                  width={canvasWidth}
                  height={canvasHeight}
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    pointerEvents: "none",
                    overflow: "visible",
                    zIndex: 0,
                  }}
                >
                  <defs>
                    <marker
                      id="canvas-arrowhead"
                      markerWidth="10"
                      markerHeight="10"
                      refX="10"
                      refY="5"
                      orient="auto"
                      markerUnits="userSpaceOnUse"
                    >
                      <path
                        d="M 0 0 L 10 5 L 0 10 z"
                        fill="#526579"
                      />
                    </marker>

                    <marker
                      id="canvas-arrowhead-selected"
                      markerWidth="10"
                      markerHeight="10"
                      refX="10"
                      refY="5"
                      orient="auto"
                      markerUnits="userSpaceOnUse"
                    >
                      <path
                        d="M 0 0 L 10 5 L 0 10 z"
                        fill="#1976d2"
                      />
                    </marker>
                  </defs>

                  {canvasConnections.map((connection) => {
                    const source = nodeAnchors[connection.sourceId];
                    const target = nodeAnchors[connection.targetId];

                    if (!source || !target) return null;

                    const points = getArrowEndpoints(source, target);
                    const isSelected =
                      selectedConnectionId === connection.id;

                    return (
                      <g key={connection.id}>
                        {/* Wider invisible line makes arrow selection easier. */}
                        <line
                          x1={points.x1}
                          y1={points.y1}
                          x2={points.x2}
                          y2={points.y2}
                          stroke="transparent"
                          strokeWidth="18"
                          style={{
                            pointerEvents: "stroke",
                            cursor: "pointer",
                          }}
                          onClick={() =>
                            setSelectedConnectionId(connection.id)
                          }
                        />

                        <line
                          x1={points.x1}
                          y1={points.y1}
                          x2={points.x2}
                          y2={points.y2}
                          stroke={isSelected ? "#1976d2" : "#526579"}
                          strokeWidth={isSelected ? "3.5" : "2.5"}
                          markerEnd={
                            isSelected
                              ? "url(#canvas-arrowhead-selected)"
                              : "url(#canvas-arrowhead)"
                          }
                          style={{ pointerEvents: "none" }}
                        />
                      </g>
                    );
                  })}
                </svg>

                {canvasContent.map((item, index) => {
                  const position = getCardPosition(item, index);

                  return (
                    <CanvasCard
                      key={item.id}
                      item={item}
                      x={position.x}
                      y={position.y}
                      isDragging={dragState?.itemId === item.id}
                      isSelected={selectedConnectionSource === item.id}
                      onSelect={handleNodeSelect}
                      onDragStart={handleDragStart}
                      onDragMove={handleDragMove}
                      onDragEnd={handleDragEnd}
                    />
                  );
                })}

                {canvasTexts.map((item, index) => {
                  const position = getTextPosition(item, index);

                  return (
                    <CanvasTextCard
                      key={item.id}
                      item={item}
                      x={position.x}
                      y={position.y}
                      isDragging={textDragState?.itemId === item.id}
                      isSelected={selectedConnectionSource === item.id}
                      onSelect={handleNodeSelect}
                      onUpdate={handleUpdateText}
                      onDelete={handleDeleteText}
                      onDragStart={handleTextDragStart}
                      onDragMove={handleTextDragMove}
                      onDragEnd={handleTextDragEnd}
                    />
                  );
                })}
              </Box>
            </Box>
          )}
        </CardContent>
      </Card>
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3500}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "center",
        }}
      >
        <Alert
          onClose={() => setSnackbarOpen(false)}
          severity="info"
          variant="filled"
          sx={{ width: "100%" }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
}
