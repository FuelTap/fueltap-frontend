"use client";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import SearchAddressInput from "./SearchAddressInput";
import { Loader2, MapPinHouse, Search } from "lucide-react";
import { useOrder } from "@/context/OrderProvider";
import OrderMap from "./OrderMap";
import { useState } from "react";
import { toast } from "@/components/ui/toast";

const OrderLocation = () => {
  const { push, back } = useRouter();
  const { selectedAddress, setSelectedAddress, setMapPosition } = useOrder();
  const [locating, setLocating] = useState(false);

  function handleUseCurrentLocation() {
    if (!navigator.geolocation) {
      toast.add({
        type: "error",
        description: "Geolocation is not supported by your browser.",
      });
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setMapPosition([lat, lng]);

        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`,
          );
          const data = (await res.json()) as { display_name?: string };
          setSelectedAddress({
            display_name:
              data.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
            lat: String(lat),
            lng: String(lng),
          });
        } catch {
          setSelectedAddress({
            display_name: `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
            lat: String(lat),
            lng: String(lng),
          });
        } finally {
          setLocating(false);
        }
      },
      () => {
        setLocating(false);
        toast.add({
          type: "error",
          description: "Unable to access your current location.",
        });
      },
    );
  }

  return (
    <div className="w-screen bg-neutral-400 border border-gray-100 flex flex-col gap-4 p-5 h-100 md:h-120 2xl:min-h-140! md:w-125! rounded-2xl lg:w-140! md:p-8 ">
      <div className="space-y-2  ">
        <h2 className="text-sm md:text-base font-medium lg:text-xl">
          Where should we deliver your fuel?
        </h2>
        <p className="text-grey-800 text-sm lg:text-base font-normal">
          Your address stays private and is only shared with the assigned
          delivery partner once your order is confirmed.
        </p>
      </div>

      <div className="space-y-2 ">
        <div className="relative">
          <Search className="absolute left-2 top-1/2 text-grey-800 -translate-y-1/2" />
          <SearchAddressInput />
        </div>

        <button
          type="button"
          onClick={handleUseCurrentLocation}
          disabled={locating}
          className="text-primary cursor-pointer flex items-center gap-1 disabled:opacity-60"
        >
          {locating ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <MapPinHouse size={16} />
          )}
          <span className="text-xs md:text-sm font-semibold">
            {locating ? "Detecting location..." : "Use my current location"}
          </span>
        </button>
      </div>

      <div className="h-62.5 border!">
        <OrderMap />
      </div>

      <div className="flex items-center gap-1 mt-auto!">
        <Button
          variant={"outline"}
          size={"full"}
          className={
            "text-primary border-primary outline-primary max-sm:p-2 basis-1/2"
          }
          type="button"
          onClick={() => back()}
        >
          Back
        </Button>

        <Button
          className={"max-sm:p-2 basis-1/2"}
          size={"full"}
          onClick={() => push("/user/order/step-2")}
          type="button"
          disabled={
            !selectedAddress?.display_name ||
            selectedAddress.display_name.trim() === ""
          }
        >
          Next
        </Button>
      </div>
    </div>
  );
};

export default OrderLocation;
