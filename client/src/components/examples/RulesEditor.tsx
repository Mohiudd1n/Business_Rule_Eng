import { RulesEditor } from "../RulesEditor";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Toaster } from "@/components/ui/toaster";

export default function RulesEditorExample() {
  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <RulesEditor />
        <Toaster />
      </LanguageProvider>
    </QueryClientProvider>
  );
}
