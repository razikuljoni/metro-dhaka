"use client";

import { useCallback, useState } from "react";
import { Loader } from "@/components/Loader";
import { TripPlanner } from "@/components/TripPlanner";
import { RideSection } from "@/components/RideSection";
import { FareMatrix } from "@/components/FareMatrix";
import { StationIndex } from "@/components/StationIndex";
import { PassCalculator } from "@/components/PassCalculator";
import { LineStatus } from "@/components/LineStatus";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export default function Home() {
  const [showLoader, setShowLoader] = useState(true);
  const [loaded, setLoaded] = useState(false);

  const handleLoaderDone = useCallback(() => {
    setShowLoader(false);
    setLoaded(true);
  }, []);

  return (
    <>
      {showLoader && <Loader onDone={handleLoaderDone} />}
      <SiteHeader />
      <main id="main">
        <TripPlanner animate={loaded} />
        <RideSection />
        <FareMatrix />
        <StationIndex />
        <PassCalculator />
        <LineStatus />
      </main>
      <SiteFooter />
    </>
  );
}
