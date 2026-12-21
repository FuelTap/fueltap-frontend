"use client";
import { fuelLiters, fuelType as fuelTypeOptions } from "@/lib/data/exports";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Clock, ClockFading } from "lucide-react";
import { useOrder } from "@/context/OrderProvider";
import { useRouter } from "next/navigation";
import Searching from "./Searching";
import { findNearbySuppliers } from "@/lib/server/orders";
import { toast } from "@/components/ui/toast";

const orderFrequency = [
  {
    icon: <ClockFading className="size-4 md:size-5 2xl:size-6" />,
    label: "One-Time",
    description: "Order fuel once, whenever you need it.",
  },
  {
    icon: <Clock className="size-4 md:size-5 2xl:size-6" />,
    label: "Recurring",
    description: "Regular fuel deliveries on a schedule",
  },
];

const OrderStep2 = () => {
  const {
    selectedAddress,
    orderType,
    recipientName,
    setRecipientName,
    recipientPhone,
    setRecipientPhone,
    fuelType,
    setFuelType,
    quantity,
    setQuantity,
    frequency,
    setFrequency,
    setNearbySuppliers,
    setSelectedSupplier,
  } = useOrder();
  const { push, back } = useRouter();
  const [searching, setSearching] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedAddress?.display_name) {
      toast.add({
        type: "error",
        description: "Please select a delivery address first.",
      });
      push("/user/order/location");
      return;
    }

    if (!quantity || quantity < 1) {
      toast.add({
        type: "error",
        description: "Please enter a valid fuel quantity.",
      });
      return;
    }

    if (
      orderType === "others" &&
      (!recipientName.trim() || !recipientPhone.trim())
    ) {
      toast.add({
        type: "error",
        description: "Please enter the recipient's name and phone number.",
      });
      return;
    }

    setSearching(true);
    try {
      const res = await findNearbySuppliers({
        address: selectedAddress.display_name,
        fueltype: fuelType,
      });

      if (!res.success || res.suppliers.length === 0) {
        toast.add({
          type: "error",
          description:
            res.message ||
            "No nearby suppliers found for this location and fuel type.",
        });
        setNearbySuppliers([]);
        setSelectedSupplier(null);
        return;
      }

      setNearbySuppliers(res.suppliers);
      setSelectedSupplier(null);
      push("/user/order/suppliers-found");
    } catch {
      toast.add({
        type: "error",
        description: "Unable to search for nearby suppliers right now.",
      });
    } finally {
      setSearching(false);
    }
  }

  return (
    <>
      {searching && (
        <Searching searching={searching} onSearchingChange={setSearching} />
      )}
      <div className="w-screen bg-neutral-400 border border-gray-100 flex flex-col  p-5 h-100 md:h-120 2xl:min-h-140! md:w-125! rounded-2xl lg:w-140! md:p-8 ">
        <div className="space-y-2  ">
          <h2 className="text-sm md:text-base font-medium lg:text-xl">
            What fuel do you need?
          </h2>
          <p className="text-grey-800 text-sm lg:text-base font-normal">
            Choose your fuel type, quantity, and delivery schedule.
          </p>
        </div>

        <form onSubmit={handleSubmit} id="purchase-form">
          <FieldGroup>
            {/* fuel type */}
            <div className="mt-4">
              <h4 className="text-sm font-medium">Fuel Type</h4>
              <div className=" flex items-center justify-between   my-4 rounded-3xl">
                {fuelTypeOptions.map(({ text }) => (
                  <Button
                    key={text}
                    type="button"
                    className={` ${fuelType === text ? "bg-primary text-white!" : "bg-transparent text-grey-800 hover:text-white"}  border border-grey-200 p-3 basis-[33%] rounded-[999px] h-9 md:h-11 flex items-center justify-center text-sm transition-all ease-in-out duration-150 `}
                    onClick={() => {
                      setFuelType(text);
                    }}
                  >
                    {text}
                  </Button>
                ))}
              </div>
            </div>

            {/* Quantity */}
            <div className="">
              <h4 className="text-sm font-medium">Quantity</h4>
              <div className="mt-1 flex items-center justify-between">
                <div className="flex items-center w-full h-12.5">
                  <span className="flex justify-center items-center rounded-l-[999px] bg-gray-100 text-primary-400 basis-[20%] h-full">
                    Litre(s)
                  </span>
                  <Input
                    type="number"
                    min={1}
                    value={quantity || ""}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setQuantity(Number.isFinite(val) ? val : 0);
                    }}
                    placeholder="Enter preferred quantity"
                    className="h-full! rounded-l-none! rounded-r-[999px]!"
                  />
                </div>
              </div>
            </div>

            {/* or */}
            <div className="my-3 flex items-center justify-center">
              <small className="text-xs text-grey-800 font-medium">OR</small>
            </div>

            {/* quick picks */}
            <div className="">
              <h4 className="text-sm font-medium">Quick picks</h4>
              <div className="mt-1 flex items-center justify-between">
                {fuelLiters.map(({ text }) => (
                  <Button
                    type="button"
                    key={text}
                    className={` ${quantity === text ? "bg-primary text-white!" : "bg-transparent hover:text-grey-200 text-grey-800"} border border-grey-200 p-3 basis-[24%] rounded-[999px] h-9 md:h-11 flex items-center justify-center text-sm transition-all ease-in-out duration-150 `}
                    onClick={() => {
                      setQuantity(text);
                    }}
                  >
                    <span>{text}L</span>
                  </Button>
                ))}
              </div>
            </div>

            {/* Recipient details when ordering for a friend */}
            {orderType === "others" && (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div>
                  <h4 className="mb-1 text-sm font-medium">Recipient Name</h4>
                  <Input
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="Enter recipient name"
                  />
                </div>
                <div>
                  <h4 className="mb-1 text-sm font-medium">Recipient Phone</h4>
                  <Input
                    value={recipientPhone}
                    inputMode="tel"
                    onChange={(e) => setRecipientPhone(e.target.value)}
                    placeholder="e.g. 08012345678"
                  />
                </div>
              </div>
            )}

            {/* Frequency */}
            <div className="">
              <h4 className="text-sm font-medium">Frequency</h4>
              <div className="mt-1 flex gap-2 items-center justify-between">
                {orderFrequency.map(({ icon, label, description }, index) => (
                  <button
                    type="button"
                    className={`flex  w-full cursor-pointer  md:items-center flex-col md:flex-row  gap-2 rounded-lg border border-grey-200 p-3  ${frequency === label ? "border-primary-400 text-primary-400 bg-linear-to-br from-[#DDDEFC] to-[#E7F8F2]" : "bg-transparent text-black border-0"} hover:border-primary-400 hover:text-primary-400 hover:bg-linear-to-br hover:from-[#DDDEFC] hover:to-[#E7F8F2] transition-all duration-150 ease-in-out`}
                    key={index}
                    onClick={() => setFrequency(label)}
                  >
                    <span className="size-7.5 md:size-12.5 rounded-full flex items-center justify-center bg-linear-to-br from-[#D7DBFA] to-white border border-gray-100 text-primary!">
                      {icon}
                    </span>
                    <span className="flex flex-col items-start gap-0.5">
                      <span className="text-xs md:text-sm lg:text-base  text-black font-medium">
                        {label}
                      </span>

                      <span className="text-start text-[8px] md:text-xs text-grey-800">
                        {description}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* submit */}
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
                type="submit"
                disabled={searching}
                size={"full"}
                className={`max-sm:p-2 basis-1/2`}
              >
                Submit Order
              </Button>
            </div>
          </FieldGroup>
        </form>
      </div>
    </>
  );
};

export default OrderStep2;
