import { useImperativeHandle, type ComponentProps, type Ref, type ReactNode } from 'react';
import {
  useForm,
  FormProvider,
  type FieldValues,
  type UseFormReturn,
  type UseFormProps,
  type SubmitHandler,
  type SubmitErrorHandler,
} from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { z } from 'zod';
export type FormHandle<T extends FieldValues, O extends FieldValues = T> = UseFormReturn<
  T,
  unknown,
  O
>;
export function Form<T extends FieldValues, O extends FieldValues = T>({
  children,
  handleSubmit,
  handleInvalid,
  validationSchema,
  options,
  ref,
  ...props
}: Omit<ComponentProps<'form'>, 'children' | 'onSubmit' | 'ref'> & {
  children: (methods: FormHandle<T, O>) => ReactNode;
  handleSubmit: SubmitHandler<O>;
  handleInvalid?: SubmitErrorHandler<T>;
  validationSchema?: z.ZodType<O, T>;
  options?: Omit<UseFormProps<T, unknown, O>, 'resolver'>;
  ref?: Ref<FormHandle<T, O>>;
}) {
  const methods = useForm<T, unknown, O>({
    ...options,
    resolver: validationSchema ? zodResolver(validationSchema) : undefined,
  });
  useImperativeHandle(ref, () => methods, [methods]);
  return (
    <FormProvider {...methods}>
      <form
        {...props}
        data-slot="form"
        noValidate
        onSubmit={methods.handleSubmit(handleSubmit, handleInvalid)}
      >
        {children(methods)}
      </form>
    </FormProvider>
  );
}
