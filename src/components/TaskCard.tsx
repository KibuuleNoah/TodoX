import React, { useEffect, useState } from "react";
import { Loader, SpaceIcon, Trash, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import type { Task } from "@/lib/appwrite";
import { config, db } from "@/appwriteConfig";
import { motion } from "framer-motion";

const TaskCard: React.FC<{
  task: Task;
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
}> = ({ task, tasks, setTasks }) => {
  // only used to show a spinner while the checkbox update is in flight
  const [loading, setLoading] = useState(false);

  const handleTaskCheck = () => {
    setLoading(true);

    const taskState: boolean =
      tasks.find((t) => t.$id === task.$id)?.completed || false;

    try {
      (async () => {
        // flip the completed flag in the DB
        await db.updateRow({
          databaseId: config.databaseId,
          tableId: config.tableTaskId,
          rowId: task.$id,
          data: {
            completed: !taskState,
          },
        });

        // only runs after DB confirms, but keeps UI in sync
        setTasks(
          tasks.map((t) =>
            t.$id === task.$id ? { ...t, completed: !taskState } : t,
          ),
        );
        setLoading(false);
      })();
    } catch (err: any) {
      // TODO: surface this to the user instead of priniting it
      console.log(err);
    }
  };

  const handleTaskDelete = () => {
    try {
      (async () => {
        await db.deleteRow({
          databaseId: config.databaseId,
          tableId: config.tableTaskId,
          rowId: task.$id,
        });

        // remove task from local state without the UI waiting for a refetch
        setTasks(tasks.filter((t) => t.$id !== task.$id));
      })();
    } catch (err: any) {
      console.log(err);
    }
  };

  return (
    // framer handles the enter/exit animation, this makes it slide in nicely
    <motion.div
      key={task.$id}
      initial={{ opacity: 0, height: 0, marginBottom: 0 }}
      animate={{ opacity: 1, height: "auto", marginBottom: 16 }}
      exit={{
        opacity: 0,
        height: 0,
        marginBottom: 0,
        transition: { duration: 0.3 },
      }}
      className="overflow-hidden"
    >
      <div className="group flex items-center justify-between p-3 rounded-xl border border-white/20 bg-white/20 dark:bg-white/5 hover:bg-white/40 transition-all duration-300">
        <div className="flex items-center space-x-3">
          {/* swap the checkbox for a spinner while the DB call is pending */}
          {loading ? (
            <Loader className="h-4 w-4 animate-spin text-muted-foreground" />
          ) : (
            <Checkbox
              checked={task.completed}
              onCheckedChange={handleTaskCheck}
              className="rounded-full"
            />
          )}

          {/* strike through + fade when done */}
          <span
            className={`text-sm font-medium ${task.completed ? "line-through opacity-40" : ""}`}
          >
            {task.text}
          </span>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={handleTaskDelete}
          className="text-red-500 h-8 w-8 p-0 hover:text-destructive"
        >
          <Trash className="h-4 w-4" />
        </Button>
      </div>
    </motion.div>
  );
};

export default TaskCard;
