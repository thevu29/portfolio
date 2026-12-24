import { COPYRIGHT_YEAR } from "@/content/pages";
import { ArrowButton, PageTitle } from "@/components/primitives";

export default function NotFound() {
  return (
    <main>
      <PageTitle
        title="404"
        year={COPYRIGHT_YEAR}
        description="That route doesn't exist. It may have moved."
      />
      <div className="wrap pb-32">
        <h2 className="type-title">Page not found</h2>
        <div className="mt-8">
          <ArrowButton href="/">Back home</ArrowButton>
        </div>
      </div>
    </main>
  );
}
