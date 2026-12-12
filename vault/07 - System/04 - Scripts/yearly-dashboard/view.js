// KIOMARS yearly charts — delegates to the shared period dashboard.
// The yearly note (named YYYY) calls:
//   await dv.view("07 - System/04 - Scripts/yearly-dashboard", { chart: "wheel" });
// Chart names: wheel | months | sleep | habits | habit-heat | activity | project-heat
await dv.view("07 - System/04 - Scripts/quarterly-dashboard", input);
