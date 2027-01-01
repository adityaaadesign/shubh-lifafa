# More than one UPI ID: the plan (2027-01-01)

**A plan only. Nothing here is built.** It waits for the bank's answers.

## The problem
NPCI's circular OC 181B (4 September 2024) limits what one bank account can receive from people in 24 hours:

- 50 payments, of any size.
- Of payments of ₹2,000 or more: 25 payments or ₹4 lakh in total, whichever comes first.

The limit is on the **bank account**, not the UPI ID. Two UPI IDs on the same account share one limit. Any other money a person sends to that account that day counts too.

Not known: whether every bank applies it in the same way, and what the guest's app says when it happens.

## 1. What to ask the bank
Ask the bank that holds the account on the poster, in writing if possible.

1. Does the limit of 50 person-to-person UPI payments in 24 hours (NPCI OC 181B) apply to my savings account? Is your own limit lower?
2. Does the limit of 25 payments or ₹4 lakh, for payments of ₹2,000 and above, apply as well?
3. Are the 24 hours counted from each payment, or from midnight?
4. What does the sender see when my account has reached the limit? Is their money ever taken and returned later?
5. Can the limit be raised for one day, for a wedding, if I tell you before?
6. May wedding gifts for us go to more than one family account, such as mine, my partner's and a parent's? Would many small payments in one evening get an account checked or frozen?
7. Should I tell you the wedding date in advance?

Ask a chartered accountant one thing: if gifts meant for the couple arrive in a parent's account, whose gift is it for tax?

## 2. How several UPI IDs would work

### Where the extra IDs are kept
| | In the poster's link | On the server (**my pick**) |
|---|---|---|
| Old posters | Can't get a second ID | Get it, if they carry an envelope code |
| Size of the QR | Grows by about 20 letters for each ID. The link must stay under 200 | No change |
| Changing an ID after printing | Not possible | Possible |
| No internet at the venue | All IDs work | Only the first ID works, as today |

The first ID stays in the link, so a poster still works when the server can't be reached. The others sit in `open/{code}`, the one record a guest's phone may already read. It holds only the goal's % today.

Posters made before envelopes had codes keep working with their one ID.

### Sharing gifts between accounts
A guest's phone can't ask "how many gifts has this account had?", because that would show the count to guests. So each phone picks one of the IDs by chance, and keeps it for that gift.

If gifts are split by chance and nothing else reaches these accounts that day, the chance that one of them passes 50 is:

| UPI gifts in 24 hours | 2 accounts | 3 accounts | 4 accounts |
|---|---|---|---|
| 70 | below 0.1% | below 0.1% | below 0.1% |
| 80 | 2% | below 0.1% | below 0.1% |
| 90 | 25% | below 0.1% | below 0.1% |
| 100 | 92% | 0.1% | below 0.1% |
| 120 | certain | 7% | below 0.1% |
| 150 | certain | nearly certain | 3% |

So two accounts are safe to about 80 UPI gifts a day, three to about 110 and four to about 140. This covers only the limit of 50. Larger gifts reach the limit of 25 sooner.

When a payment is refused, the guest taps **Try their other UPI ID** and gets the next one. That also covers a full account the split didn't expect.

### What changes
- **Setup:** after the first UPI ID, one optional line, "Add another bank account". Up to three more. Each needs a short name, such as "Rohan's account", and the same check as the first ID.
- **Database:** the envelope gets a list of up to three more IDs with their names. `open/{code}` gets the IDs only. A guest's gift says which ID it was for, so the couple know which bank app to check.
- **Rules:** only the couple may change the list. Each ID has the same length check as today. A guest may send a number from 0 to 3 with a gift, nothing else new. Guests still can't read gifts, totals or counts.
- **Shagun list:** "UPI, in your bank?" becomes "UPI, in Rohan's account?"
- **Tests:** old links with and without a code, the server being down, a removed ID, a guest sending a wrong number.

**What guests can learn:** a guest with the poster could read all the couple's UPI IDs. Today they can read one. Tell the couple when they add an ID.

**A risk to weigh:** someone who gets into the couple's Google account could change where the money goes. That is true today for new posters. With IDs on the server it would also be true for posters already on the wall. So a changed or added ID should send both partners a note inside the app, and the poster's own ID should never be replaced by the server.

## 3. What to tell people

**To the couple, in setup, under the UPI ID:**

> **Expecting many guests?**
> A bank account may stop taking UPI gifts after 50 in 24 hours. Keep envelopes at the shagun table too.

Once more IDs can be added, the second line becomes: "Add a second bank account, such as your partner's."

**To a guest whose payment is refused, on the pay screen:**

> **Did your app refuse?**
> Check that no money was sent. Then try their other UPI ID, or give an envelope.

Today, with one ID: "Check that no money was sent. Then try again later, or give an envelope."

We can't see why a bank refused, so the words never say that the limit was reached.

## What I would do
1. Get answers to questions 1, 4 and 6 first. They decide whether this is worth building.
2. For the first real wedding, pick a small one (fewer than 50 UPI gifts) and use one ID.
3. Build the server version after that wedding, only if the bank is fine with it.
4. The note to couples is true today and small. It could go live before the rest, once question 1 is answered.
