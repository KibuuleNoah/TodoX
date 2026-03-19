"use client";

import { AnimatePresence } from "framer-motion";

import React, { useState, useEffect } from "react";
import { Plus, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import TaskCard from "./components/TaskCard";
import { type Task } from "./lib/appwrite";
import { db, config } from "./appwriteConfig";
import { ID } from "appwrite";

const App: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [input, setInput] = useState("");
  const [filter, setFilter] = useState("all");
  const { setTheme, theme } = useTheme();

  // fetch all tasks once on mount
  useEffect(() => {
    try {
      (async () => {
        const resp = await db.listRows<Task>({
          databaseId: config.databaseId,
          tableId: config.tableTaskId,
        });
        setTasks(resp.rows);
      })();
    } catch (err: any) {
      console.log(err);
    }
  }, []);

  const addTask = () => {
    // don't bother if it's just whitespace
    if (!input.trim()) return;

    const newTask = {
      text: input,
      completed: false,
      $id: "", // gets filled in below once Appwrite gives us the real ID
    };

    try {
      (async () => {
        const resp = await db.createRow({
          databaseId: config.databaseId,
          tableId: config.tableTaskId,
          rowId: ID.unique(),
          data: newTask,
        });

        // patch the ID in before pushing to state
        newTask.$id = resp.$id;
        setTasks((prev) => [...prev, newTask as Task]);
        setInput("");
      })();
    } catch (err: any) {
      console.log(err);
    }
  };

  // recomputes on every render
  // but it's cheap enough to effect perf
  const progress =
    tasks.length > 0
      ? Math.round(
          (tasks.filter((t) => t.completed).length / tasks.length) * 100,
        )
      : 0;

  // filter in memory, no extra DB calls needed
  const filteredTasks = tasks.filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "completed") return t.completed;
    return true; // "all"
  });

  return (
    <Card className="w-full max-w-md shadow-2xl bg-white/30 dark:bg-black/40 backdrop-blur-xl border-white/20 dark:border-white/10">
      <CardHeader className="flex flex-row items-center justify-between pb-4">
        <div className="space-y-1">
          <CardTitle className="text-2xl font-bold tracking-tight">
            Focus
          </CardTitle>
          <p className="text-xs text-muted-foreground">Stay productive today</p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        >
          <Sun className="h-5 w-5 dark:scale-0 transition-all" />
          <Moon className="absolute h-5 w-5 scale-0 dark:scale-100 transition-all" />
        </Button>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="space-y-2">
          <div className="flex justify-between text-xs font-medium">
            <span>Monthly Goal</span>
            <span>{progress}%</span>
          </div>
          <Progress value={progress} className="h-1.5" />
        </div>

        <div className="flex space-x-2">
          <Input
            placeholder="Next big thing..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="bg-white/40 dark:bg-black/20 border-white/20"
          />
          <Button
            onClick={addTask}
            size="icon"
            className="shrink-0 bg-primary/80 hover:bg-primary shadow-lg"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>

        <Tabs defaultValue="all" className="w-full" onValueChange={setFilter}>
          <TabsList className="grid w-full grid-cols-3 bg-black/10 dark:bg-white/10 backdrop-blur-md border border-white/10">
            <TabsTrigger
              value="all"
              className="data-[state=active]:bg-white/50 dark:data-[state=active]:bg-white/20 data-[state=active]:shadow-sm transition-all"
            >
              All
            </TabsTrigger>
            <TabsTrigger
              value="active"
              className="data-[state=active]:bg-white/50 dark:data-[state=active]:bg-white/20 data-[state=active]:shadow-sm transition-all"
            >
              Active
            </TabsTrigger>
            <TabsTrigger
              value="completed"
              className="data-[state=active]:bg-white/50 dark:data-[state=active]:bg-white/20 data-[state=active]:shadow-sm transition-all"
            >
              Done
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1 scrollbar-hide">
          <AnimatePresence initial={false}>
            {filteredTasks.map((task) => (
              <TaskCard
                key={task.$id}
                task={task}
                tasks={tasks}
                setTasks={setTasks}
              />
            ))}
          </AnimatePresence>
        </div>
      </CardContent>
    </Card>
  );
};

export default App;
