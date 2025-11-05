import React, { createContext, useContext, useState, ReactNode } from "react";

interface BottomSheetVisibilityContextType {
  isSheetOpen: boolean;
  setIsSheetOpen: (value: boolean) => void;
  cartsOrder: any;
  setCartsOrder: any;
}

const BottomSheetVisibilityContext =
  createContext<BottomSheetVisibilityContextType>({
    isSheetOpen: false,
    setIsSheetOpen: () => {},
    cartsOrder: {},
    setCartsOrder: () => {},
  });

export const BottomSheetVisibilityProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [cartsOrder, setCartsOrder] = useState<any>({});

  return (
    <BottomSheetVisibilityContext.Provider
      value={{
        isSheetOpen,
        setIsSheetOpen,
        cartsOrder,
        setCartsOrder,
      }}
    >
      {children}
    </BottomSheetVisibilityContext.Provider>
  );
};

export const useBottomSheetVisibility = () =>
  useContext(BottomSheetVisibilityContext);
