"use client";
import { Button, Collapse } from "@mantine/core";
import {
  IconCheck,
  IconChevronDown,
  IconInfoCircle,
  IconTrash,
} from "@tabler/icons-react";
import dayjs from "dayjs";
import { useState } from "react";
import { useStreakContext } from "@/context/StreakContext";
import { disclaimer, effortLevels } from "@/lib/data";
import { RunData } from "@/lib/interfaces";
import EffortDot from "./EffortDot";
import Sheet from "./Sheet";

export default function RunSheet() {
  const { selectedRun, selectRun } = useStreakContext();

  return (
    <Sheet
      opened={!!selectedRun}
      onClose={() => selectRun(null)}
      eyebrow={selectedRun && dayjs(selectedRun.date).format("D MMMM YYYY")}
      title={selectedRun && dayjs(selectedRun.date).format("dddd")}
    >
      {/* Remount per date so the form starts from the selected run */}
      {selectedRun && <RunForm key={selectedRun.date} run={selectedRun} />}
    </Sheet>
  );
}

function RunForm({ run }: { run: RunData }) {
  const { runs, addRun, removeRun, selectRun } = useStreakContext();
  const [effort, setEffort] = useState(run.effort);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [showInfo, setShowInfo] = useState(false);

  const existing = runs.find((r) => r.date === run.date);
  const selectedLevel =
    effortLevels.find((e) => e.value === effort) ?? effortLevels[0];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <p className="eyebrow">Effort</p>
        <div role="radiogroup" className="grid grid-cols-3 gap-2">
          {effortLevels.map((level) => {
            const active = level.value === effort;
            return (
              <button
                key={level.value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setEffort(level.value)}
                className={`flex cursor-pointer flex-col items-center gap-3 rounded-2xl border px-2 pt-5 pb-3 transition-all duration-200 active:scale-[0.97] ${
                  active
                    ? "border-accent/50 bg-accent/10"
                    : "border-white/6 bg-white/3 hover:bg-white/6"
                }`}
              >
                <span className="flex h-6 items-center justify-center">
                  <EffortDot
                    effort={level.value}
                    tone={active ? "current" : "run"}
                    unit={4}
                  />
                </span>
                <span
                  className={`text-sm font-medium ${
                    active ? "text-accent" : "text-white/70"
                  }`}
                >
                  {level.level}
                </span>
              </button>
            );
          })}
        </div>
        <p className="min-h-10 text-sm text-white/60">{selectedLevel.summary}</p>

        <button
          type="button"
          onClick={() => setShowInfo((v) => !v)}
          className="flex w-fit cursor-pointer items-center gap-1.5 text-xs text-fg-subtle transition-colors hover:text-fg-muted"
          aria-expanded={showInfo}
        >
          <IconInfoCircle size={14} />
          About effort levels
          <IconChevronDown
            size={14}
            className={`transition-transform ${showInfo ? "rotate-180" : ""}`}
          />
        </button>
        <Collapse expanded={showInfo}>
          <div className="tile flex flex-col gap-4 rounded-2xl p-4">
            {effortLevels.map((e) => (
              <div key={e.level} className="flex flex-col gap-1">
                <h3 className="text-sm font-medium text-white/90">{e.level}</h3>
                <p className="text-xs leading-relaxed text-white/50">
                  {e.description}
                </p>
              </div>
            ))}
            <p className="border-t border-white/6 pt-3 text-xs leading-relaxed text-white/40">
              {disclaimer}
            </p>
          </div>
        </Collapse>
      </div>

      <div className="flex gap-2">
        {existing && (
          <Button
            size="lg"
            variant={confirmDelete ? "white" : "subtle"}
            color={confirmDelete ? "dark" : "gray"}
            leftSection={<IconTrash size={18} />}
            onClick={() =>
              confirmDelete ? removeRun(run.date) : setConfirmDelete(true)
            }
            className={`shrink-0 ${confirmDelete ? "" : "text-fg-muted"}`}
          >
            {confirmDelete ? "Confirm" : "Delete"}
          </Button>
        )}
        <Button
          size="lg"
          fullWidth
          leftSection={<IconCheck size={18} />}
          onClick={() => {
            addRun({ date: run.date, effort });
            selectRun(null);
          }}
        >
          {existing ? "Update run" : "Save run"}
        </Button>
      </div>
    </div>
  );
}
