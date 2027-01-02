import "@expo/metro-runtime";
import "../../global.css";
import { registerRootComponent } from "expo";
import { applicationId } from "expo-application";
import { ExpoRoot } from "expo-router";
import { ctx } from "expo-router/_ctx";
import { useEffect, useState } from "react";
import { Keyboard, View } from "react-native";
import { inventory, flows, locales, type Locale, type Scenario } from "../inventory";
import { setup, type Request } from "./setup";
import { endpoint, report } from "./useReport";

if (!__DEV__ || applicationId !== "com.meh_chow.quickpanelbackgroundcropper.dev") {
  throw new Error("Requires QPBC Dev");
}
const wait = (ms:number) => new Promise<void>(resolve=>setTimeout(resolve,ms));
function findScene(id: string): Scenario | undefined {
  for (const flow of flows) {
    for (const journey of ["new","saved"] as const) {
      if (id === flow + "-journey-" + journey) return {id,flow,journey,route:"/",inventory:"journey",expect:"landing.startCustomizing"};
    }
  }
  return inventory.find(scene=>scene.id === id);
}

function CaptureRoot() {
  const [active,setActive] = useState<Request | null>(null);
  useEffect(()=>{
    let disposed = false;
    let previous = "";
    async function listen() {
      while (!disposed) {
        try {
          const response = await fetch(endpoint + "/next?after=" + previous);
          if (disposed || response.status === 204) continue;
          const {id,token,locale} = await response.json() as {id:string;token:string;locale:Locale};
          const scene = findScene(id);
          if (!scene || !locales.includes(locale)) throw new Error("Unknown scene");
          previous = token;
          Keyboard.dismiss();
          setActive(null);
          await wait(100);
          if (disposed) return;
          try {
            const job = {token,scene,locale};
            await setup(job);
            if (!disposed) setActive(job);
          } catch (error) {
            await report({token,error:String(error)});
          }
        } catch { await wait(1100); }
      }
    }
    void listen();
    return () => { disposed = true; };
  },[]);
  return active
    ? <ExpoRoot key={active.token} context={ctx} location={active.scene.route}/>
    : <View style={{flex:1,backgroundColor:"#111827"}}/>;
}
registerRootComponent(CaptureRoot);
