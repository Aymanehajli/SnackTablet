import React, { useEffect, useState } from 'react';
import { useCart } from '../context/CartContext';
import { CartItem, TacoCustomization, SmashBurgerCustomization, SandwishCustomization, FritesCustomization } from '../types';
import { supplementApi } from '../services/api';

function isTacoCustomization(custom: any): custom is TacoCustomization {
  return custom && typeof custom.size === 'string' && Array.isArray(custom.meats);
}

function isSmashBurgerCustomization(custom: any): custom is SmashBurgerCustomization {
  return custom && typeof custom.sauce === 'string' && typeof custom.isMenu === 'boolean';
}

function isSandwishCustomization(custom: any): custom is SandwishCustomization {
  return custom && Array.isArray(custom.sauces) && custom.salad && Array.isArray(custom.supplements) && typeof custom.bread === 'string';
}

function isFritesCustomization(custom: any): custom is FritesCustomization {
  return custom && typeof custom.size === 'string' && typeof custom.sauce === 'string';
}

const CartSidebar: React.FC = () => {
  const { items, removeFromCart, clearCart, getTotalPrice } = useCart();
  const [supplements, setSupplements] = useState<{ name: string; price: number }[]>([]);

  useEffect(() => {
    supplementApi.getAll().then(res => setSupplements(res.data || []));
  }, []);

  // Helper to calculate item price with supplements
  const calculateItemPrice = (item: CartItem) => {
    // For tacos, use the price that was calculated and passed from the modal
    if (item.category === 'Tacos' && item.customizations) {
      console.log('Taco item in cart:', {
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        customizations: item.customizations
      });
      return item.price * item.quantity; // item.price already contains the calculated price
    }
    
    // For taco offers, use the offer price
    if (item.category === 'Taco Offers') {
      return item.price * item.quantity;
    }
    
    // For sandwiches, use the calculated price from the modal
    if (item.category === 'Sandwishes') {
      return item.price * item.quantity; // item.price already contains the calculated price with supplements
    }
    
    // For Frites, use the calculated price from the modal
    if (item.category === 'Frites') {
      return item.price * item.quantity; // item.price already contains the calculated price
    }
    
    // For Gratin, use the calculated price from the modal
    if (item.category === 'Gratin') {
      return item.price * item.quantity; // item.price already contains the calculated price
    }
    
    // For Kid, use the calculated price from the modal
    if (item.category === 'Kid') {
      return item.price * item.quantity; // item.price already contains the calculated price
    }
    
    // For Burgers, Smashes, and Naan, use the calculated price from the modal
    if (item.category === 'Burgers' || item.category === 'Smashes' || item.category === 'Naan') {
      return item.price * item.quantity; // item.price already contains the calculated price
    }
    
    // For Tex-Mex, use the calculated price from the modal
    if (item.category === 'Tex-Mex') {
      return item.price * item.quantity; // item.price already contains the calculated price
    }
    
    // For other items, calculate supplements
    let basePrice = item.price;
    if (item.customizations && 'supplements' in item.customizations && Array.isArray(item.customizations.supplements)) {
      item.customizations.supplements.forEach((suppName: string) => {
        const supp = supplements.find(s => s.name === suppName);
        if (supp) basePrice += supp.price;
      });
    }
    return basePrice * item.quantity;
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      right: 0,
      height: '100vh',
      width: 380,
      background: '#fff',
      boxShadow: '-2px 0 8px rgba(0,0,0,0.15)',
      zIndex: 1000,
      padding: 24,
      overflowY: 'auto',
      transition: 'transform 0.3s',
      borderLeft: '2px solid #e11d48',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ margin: 0 }}>Shopping Cart</h2>
      </div>
      
      {items.length === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        <>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {items.map((item: CartItem) => (
              <li key={item.id} style={{ marginBottom: 12, borderBottom: '1px solid #eee', paddingBottom: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <strong>{item.name}</strong> x {item.quantity}
                  </div>
                  <div>
                    €{calculateItemPrice(item).toFixed(2)}
                    <button
                      style={{ marginLeft: 12, color: 'red', border: 'none', background: 'none', cursor: 'pointer' }}
                      onClick={() => removeFromCart(item.id, item.customizations)}
                      title={`Remove ${item.name}`}
                    >
                      Remove
                    </button>
                  </div>
                </div>
                
                {/* Order Details - Kitchen Format */}
                {item.customizations && (
                  <div style={{ 
                    marginTop: 8, 
                    marginLeft: 8, 
                    fontSize: 12, 
                    color: '#000',
                    backgroundColor: '#f8f9fa',
                    padding: '8px',
                    borderRadius: '4px',
                    border: '1px solid #dee2e6',
                    fontFamily: 'monospace'
                  }}>
                    {/* Kitchen Order Details */}
                    <div style={{ fontWeight: 'bold', marginBottom: '4px', fontSize: '13px' }}>
                      📋 ORDER DETAILS:
                    </div>

                    {/* Taco Customization Details */}
                    {isTacoCustomization(item.customizations) && (
                      <>
                        <div>• Size: <b>{item.customizations.size}</b></div>
                        {item.customizations.meats.length > 0 ? (
                          <div>• Meat: <b>{item.customizations.meats.join(', ')}</b></div>
                        ) : (
                          <div>• Meat: <b>None</b></div>
                        )}
                        <div>• Sauce: <b>{item.customizations.sauce}</b></div>
                        {item.customizations.supplements.length > 0 ? (
                          <div>• Extras: <b>{item.customizations.supplements.join(', ')}</b></div>
                        ) : (
                          <div>• Extras: <b>None</b></div>
                        )}
                        {item.customizations.isCombo ? (
                          <div>
                            <div style={{ color: '#28a745', fontWeight: 'bold' }}>• ✓ COMBO INCLUDED</div>
                            <div style={{ marginLeft: '8px' }}>- Fries: <b>{item.customizations.comboOptions?.fries || 'Not selected'}</b></div>
                            <div style={{ marginLeft: '8px' }}>- Drink: <b>{item.customizations.comboOptions?.drink || 'Not selected'}</b></div>
                          </div>
                        ) : (
                          <div style={{ color: '#666', fontStyle: 'italic' }}>• Solo (No combo)</div>
                        )}
                      </>
                    )}

                    {/* SmashBurger Customization Details */}
                    {isSmashBurgerCustomization(item.customizations) && (
                      <>
                        <div>• Sauce: <b>{item.customizations.sauce}</b></div>
                        {item.customizations.isMenu ? (
                          <div>
                            <div style={{ color: '#28a745', fontWeight: 'bold' }}>• ✓ MENU INCLUDED</div>
                            <div style={{ marginLeft: '8px' }}>- Fries: <b>{item.customizations.menuOptions?.fries || 'Not selected'}</b></div>
                            <div style={{ marginLeft: '8px' }}>- Drink: <b>{item.customizations.menuOptions?.drink || 'Not selected'}</b></div>
                          </div>
                        ) : (
                          <div style={{ color: '#666', fontStyle: 'italic' }}>• Solo (No menu)</div>
                        )}
                        <div>
                          • Ingredients: <b>{(() => {
                            const selectedIngredients = Object.entries(item.customizations.ingredients)
                              .filter(([_, v]) => v)
                              .map(([k]) => k.charAt(0).toUpperCase() + k.slice(1));
                            return selectedIngredients.length > 0 ? selectedIngredients.join(', ') : 'None';
                          })()}</b>
                        </div>
                      </>
                    )}

                    {/* Sandwish Customization Details */}
                    {item.category === 'Sandwishes' && item.customizations && (
                      <>
                        {/* Sauces */}
                        {(item.customizations as any).sauces && (item.customizations as any).sauces.length > 0 ? (
                          <div>• Sauces: <b>{(item.customizations as any).sauces.join(', ')}</b></div>
                        ) : (
                          <div>• Sauces: <b>None</b></div>
                        )}
                        
                        {/* Supplements */}
                        {(item.customizations as any).supplements && (item.customizations as any).supplements.length > 0 ? (
                          <div>• Extras: <b>{(item.customizations as any).supplements.join(', ')}</b></div>
                        ) : (
                          <div>• Extras: <b>None</b></div>
                        )}
                        
                        {/* Bread */}
                        <div>• Bread: <b>{(item.customizations as any).bread || 'Not selected'}</b></div>
                        
                        {/* Salad Options */}
                        <div>
                          • Salad: <b>{(() => {
                            if (!(item.customizations as any).salad) return 'None';
                            const selectedSalad = Object.entries((item.customizations as any).salad)
                            .filter(([_, v]) => v)
                              .map(([k]) => k.charAt(0).toUpperCase() + k.slice(1));
                            return selectedSalad.length > 0 ? selectedSalad.join(', ') : 'None';
                          })()}</b>
                        </div>
                        
                        {/* Menu Options */}
                        {(item.customizations as any).isMenu ? (
                          <div>
                            <div style={{ color: '#28a745', fontWeight: 'bold' }}>• ✓ MENU INCLUDED</div>
                            <div style={{ marginLeft: '8px' }}>- Fries: <b>{(item.customizations as any).menuOptions?.fries || 'Not selected'}</b></div>
                            <div style={{ marginLeft: '8px' }}>- Drink: <b>{(item.customizations as any).menuOptions?.drink || 'Not selected'}</b></div>
                          </div>
                        ) : (
                          <div style={{ color: '#666', fontStyle: 'italic' }}>• Solo (No menu)</div>
                        )}
                        
                        {/* Special Request */}
                        {(item.customizations as any).specialRequest && (
                          <div style={{ color: '#e74c3c', fontStyle: 'italic', fontWeight: 'bold' }}>
                            • SPECIAL: <b>{(item.customizations as any).specialRequest}</b>
                          </div>
                        )}
                      </>
                    )}

                    {/* Frites Customization Details */}
                    {item.category === 'Frites' && item.customizations && (
                      <>
                        <div>• Size: <b>{(item.customizations as any).size}</b></div>
                        <div>• Sauce: <b>{(item.customizations as any).sauce}</b></div>
                        {(item.customizations as any).specialRequest && (
                          <div style={{ color: '#e74c3c', fontStyle: 'italic', fontWeight: 'bold' }}>
                            • SPECIAL: <b>{(item.customizations as any).specialRequest}</b>
                          </div>
                        )}
                      </>
                    )}

                    {/* Gratin Customization Details */}
                    {item.category === 'Gratin' && item.customizations && (
                      <>
                        <div>• Meat: <b>{(item.customizations as any).meat}</b></div>
                        <div>• Sauce: <b>{(item.customizations as any).sauce}</b></div>
                        {(item.customizations as any).specialRequest && (
                          <div style={{ color: '#e74c3c', fontStyle: 'italic', fontWeight: 'bold' }}>
                            • SPECIAL: <b>{(item.customizations as any).specialRequest}</b>
                          </div>
                        )}
                      </>
                    )}

                    {/* Kid Customization Details */}
                    {item.category === 'Kid' && item.customizations && (
                      <>
                        <div>• Option: <b>{(item.customizations as any).option === 'nuggets' ? '4 Nuggets' : 'Cheese'}</b></div>
                        <div>• Sauce: <b>{(item.customizations as any).sauce}</b></div>
                        {(item.customizations as any).specialRequest && (
                          <div style={{ color: '#e74c3c', fontStyle: 'italic', fontWeight: 'bold' }}>
                            • SPECIAL: <b>{(item.customizations as any).specialRequest}</b>
                          </div>
                        )}
                      </>
                    )}

                    {/* Tex-Mex Customization Details */}
                    {item.category === 'Tex-Mex' && item.customizations && (
                      <>
                        <div>• Size: <b>{(item.customizations as any).size}</b></div>
                        <div>• Sauce: <b>{(item.customizations as any).sauce}</b></div>
                        {(item.customizations as any).specialRequest && (
                          <div style={{ color: '#e74c3c', fontStyle: 'italic', fontWeight: 'bold' }}>
                            • SPECIAL: <b>{(item.customizations as any).specialRequest}</b>
                          </div>
                        )}
                      </>
                    )}

                    {/* Burger/Smash/Naan Customization Details */}
                    {(item.category === 'Burgers' || item.category === 'Smashes' || item.category === 'Naan') && item.customizations && (
                      <>
                        {/* Sauces */}
                        {(item.customizations as any).sauces && (item.customizations as any).sauces.length > 0 ? (
                          <div>• Sauces: <b>{(item.customizations as any).sauces.join(', ')}</b></div>
                        ) : (
                          <div>• Sauces: <b>None</b></div>
                        )}
                        
                        {/* Supplements */}
                        {(item.customizations as any).supplements && (item.customizations as any).supplements.length > 0 ? (
                          <div>• Extras: <b>{(item.customizations as any).supplements.join(', ')}</b></div>
                        ) : (
                          <div>• Extras: <b>None</b></div>
                        )}
                        
                        {/* Salad Options */}
                        <div>
                          • Salad: <b>{(() => {
                            if (!(item.customizations as any).salad) return 'None';
                            const selectedSalad = Object.entries((item.customizations as any).salad)
                            .filter(([_, v]) => v)
                              .map(([k]) => k.charAt(0).toUpperCase() + k.slice(1));
                            return selectedSalad.length > 0 ? selectedSalad.join(', ') : 'None';
                          })()}</b>
                        </div>
                        
                        {/* Menu Options */}
                        {(item.customizations as any).menu ? (
                          <div>
                            <div style={{ color: '#28a745', fontWeight: 'bold' }}>• ✓ MENU INCLUDED</div>
                            <div style={{ marginLeft: '8px' }}>- Fries: <b>{(item.customizations as any).fries || 'Not selected'}</b></div>
                            <div style={{ marginLeft: '8px' }}>- Drink: <b>{(item.customizations as any).drink || 'Not selected'}</b></div>
                          </div>
                        ) : (
                          <div style={{ color: '#666', fontStyle: 'italic' }}>• Solo (No menu)</div>
                        )}
                        
                        {/* Special Request */}
                        {(item.customizations as any).specialRequest && (
                          <div style={{ color: '#e74c3c', fontStyle: 'italic', fontWeight: 'bold' }}>
                            • SPECIAL: <b>{(item.customizations as any).specialRequest}</b>
                          </div>
                        )}
                      </>
                    )}

                    {/* Drink Customization Details */}
                    {(item.category === 'Boisson' || item.category === 'boisson 33 cl' || item.category === 'Boisson 33 cl') && item.customizations && (
                      <>
                        <div>• Drink: <b>{(item.customizations as any).selectedDrink}</b></div>
                      </>
                    )}
                    
                    {(item.category === 'Boisson XL' || item.category === 'boisson XL') && item.customizations && (
                      <>
                        <div>• Drink XL: <b>{(item.customizations as any).selectedDrink}</b></div>
                      </>
                    )}

                    {/* Taco Offers Customization Details */}
                    {item.category === 'Taco Offers' && item.customizations && (
                      <>
                        <div>• Size: <b>{item.customizations.size}</b></div>
                        <div>• Included Meats: <b>{item.customizations.includedMeats.join(', ')}</b></div>
                        <div>• Included Sauces: <b>{item.customizations.includedSauces.join(', ')}</b></div>
                        {item.customizations.includedSupplements.length > 0 && (
                          <div>• Included Extras: <b>{item.customizations.includedSupplements.join(', ')}</b></div>
                        )}
                        {item.customizations.includesCombo && (
                          <div>
                            <div style={{ color: '#28a745', fontWeight: 'bold' }}>• ✓ COMBO INCLUDED</div>
                            <div style={{ marginLeft: '8px' }}>- Fries: <b>{item.customizations.comboFries}</b></div>
                            <div style={{ marginLeft: '8px' }}>- Drink: <b>{item.customizations.comboDrink}</b></div>
                          </div>
                        )}
                        <div style={{ color: '#e11d48', fontWeight: 'bold' }}>
                          • SAVINGS: €{(item.customizations.originalPrice - item.price).toFixed(2)} (-{item.customizations.discount}%)
                        </div>
                      </>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>
          
          <div style={{ marginTop: 16, fontWeight: 'bold', fontSize: 18 }}>
            Total: €{items.reduce((total, item) => total + calculateItemPrice(item), 0).toFixed(2)}
          </div>
          
          <button
            style={{ marginTop: 16, background: '#e11d48', color: 'white', border: 'none', padding: '10px 20px', borderRadius: 4, cursor: 'pointer', fontWeight: 600 }}
            onClick={clearCart}
          >
            Clear Cart
          </button>
        </>
      )}
    </div>
  );
};

export default CartSidebar;
